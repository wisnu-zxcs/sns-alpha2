import { dayKey, displayTimeZone, type ResponseRecord } from "./records";
import type { CompetencyState } from "./mastery";

/** Consistency and evidence coverage, in plain counts (no opaque score). */

export type ActivityDay = { day: string; answers: number };

export type Activity = {
  timeZone: string;
  days: ActivityDay[];
  activeDays: number;
  answersLast7: number;
  lastActiveAt: Date | null;
  totalAnswers: number;
  /** Plain sentence summarising the week. */
  summary: string;
};

export function computeActivity(
  records: readonly ResponseRecord[],
  now: Date,
  windowDays = 7,
): Activity {
  const counts = new Map<string, number>();
  for (const r of records) {
    const k = dayKey(r.at);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const days: ActivityDay[] = [];
  for (let i = windowDays - 1; i >= 0; i--) {
    const k = dayKey(new Date(now.getTime() - i * 24 * 3600 * 1000));
    days.push({ day: k, answers: counts.get(k) ?? 0 });
  }
  const activeDays = days.filter((d) => d.answers > 0).length;
  const answersLast7 = days.reduce((n, d) => n + d.answers, 0);
  const lastActiveAt = records.reduce<Date | null>(
    (latest, r) => (latest === null || r.at > latest ? r.at : latest),
    null,
  );
  const summary =
    records.length === 0
      ? "No answers recorded yet."
      : answersLast7 === 0
        ? "No answers in the last 7 days."
        : `You studied on ${activeDays} of the last ${windowDays} days (${answersLast7} answers).`;
  return {
    timeZone: displayTimeZone,
    days, activeDays, answersLast7, lastActiveAt,
    totalAnswers: records.length, summary,
  };
}

export type Coverage = {
  total: number;
  withEvidence: number;
  withReliableEvidence: number;
  summary: string;
};

export function computeCoverage(
  states: ReadonlyMap<string, CompetencyState>,
): Coverage {
  const all = [...states.values()];
  const withEvidence = all.filter((s) => s.answers > 0).length;
  const withReliableEvidence = all.filter(
    (s) => s.confidence === "medium" || s.confidence === "high",
  ).length;
  return {
    total: all.length,
    withEvidence,
    withReliableEvidence,
    summary: `${withEvidence} of ${all.length} skills have any evidence; ${withReliableEvidence} have enough to trust.`,
  };
}
