import { byTime, type ResponseRecord } from "./records";
import type { CompetencyState } from "./mastery";

/**
 * Weakness signals per competency (specification 5.3). Each signal is a
 * named, explained rule. One isolated mistake never triggers a signal, and
 * the level is only "attention" when more than one signal agrees.
 */
export const weaknessConfig = {
  lowAccuracy: { minRecent: 4, below: 0.7 },
  decline: { window: 5, minDrop: 0.2 },
  repeatedErrors: { minWrongOnOneQuestion: 2 },
} as const;

export type WeaknessSignalId =
  | "low_accuracy"
  | "declining"
  | "repeated_errors"
  | "overdue_reviews"
  | "fading_retention";

export type WeaknessSignal = { id: WeaknessSignalId; text: string };
export type WeaknessLevel = "none" | "watch" | "attention";

export type Weakness = {
  level: WeaknessLevel;
  signals: WeaknessSignal[];
};

const pct = (n: number) => `${Math.round(n * 100)}%`;
const accuracy = (rs: readonly ResponseRecord[]) =>
  rs.filter((r) => r.isCorrect).length / rs.length;

export function computeWeakness(
  rawRecords: readonly ResponseRecord[],
  state: CompetencyState,
  dueReviews: number,
): Weakness {
  const cfg = weaknessConfig;
  const records = [...rawRecords].sort(byTime);
  const signals: WeaknessSignal[] = [];

  const recent = records.slice(-10);
  if (recent.length >= cfg.lowAccuracy.minRecent) {
    const acc = accuracy(recent);
    if (acc < cfg.lowAccuracy.below)
      signals.push({
        id: "low_accuracy",
        text: `Recent accuracy is ${pct(acc)} over your last ${recent.length} answers.`,
      });
  }

  const w = cfg.decline.window;
  if (records.length >= 2 * w) {
    const latest = accuracy(records.slice(-w));
    const before = accuracy(records.slice(-2 * w, -w));
    if (before - latest >= cfg.decline.minDrop)
      signals.push({
        id: "declining",
        text: `Accuracy fell from ${pct(before)} to ${pct(latest)} over your last ${2 * w} answers.`,
      });
  }

  const wrongByQuestion = new Map<string, number>();
  for (const r of recent) if (!r.isCorrect) wrongByQuestion.set(r.questionId, (wrongByQuestion.get(r.questionId) ?? 0) + 1);
  if ([...wrongByQuestion.values()].some((n) => n >= cfg.repeatedErrors.minWrongOnOneQuestion))
    signals.push({
      id: "repeated_errors",
      text: "You have missed the same question more than once recently.",
    });

  if (dueReviews > 0)
    signals.push({
      id: "overdue_reviews",
      text: `${dueReviews} review ${dueReviews === 1 ? "question is" : "questions are"} due.`,
    });

  if (state.retention === "fading")
    signals.push({
      id: "fading_retention",
      text: "Your review answers suggest this is fading (an estimate).",
    });

  // Overdue reviews alone are routine, not a weakness: they need two or
  // more agreeing signals, or an accuracy-based signal, to raise the level.
  const accuracySignals = signals.filter((s) => s.id !== "overdue_reviews");
  let level: WeaknessLevel = "none";
  if (accuracySignals.length >= 2) level = "attention";
  else if (accuracySignals.length === 1) level = "watch";
  return { level, signals };
}
