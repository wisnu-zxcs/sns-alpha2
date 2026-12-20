import type { ContentStatus } from "@/modules/curriculum/schema";

/**
 * Evidence aggregation and the first mastery model (specification 5.6).
 *
 * Kept deliberately separate: exposure (lessons opened) and completion are
 * not read here at all. This model only looks at answers. All thresholds are
 * in `masteryConfig` and are explained to the learner in the UI.
 */

export const masteryConfig = {
  /** Proficiency is judged on the most recent answers. */
  recentWindow: 10,
  proficient: { minAnswers: 6, minRecentAccuracy: 0.8 },
  mastered: {
    minAnswers: 10,
    minRecentAccuracy: 0.9,
    /** A correct answer in review, this long after the first correct answer. */
    spacedReviewGapHours: 20,
  },
  confidence: { medium: 5, high: 10 },
  /**
   * Game answers are supporting evidence only (specification 4.5). At most
   * this share of structured (practice + review) answers may be matched by
   * counted game answers, so grinding a game cannot manufacture mastery.
   * With no structured answers, no game answer counts at all.
   */
  game: { maxShare: 0.25 },
  retention: {
    minReviewAnswers: 3,
    window: 6,
    holdingAccuracy: 0.8,
    fadingBelow: 0.6,
  },
} as const;

export type EvidenceEvent = {
  isCorrect: boolean;
  at: Date;
  source: "practice" | "review" | "game";
};

export const masteryStatusValues = [
  "no_evidence",
  "practising",
  "proficient",
  "mastered",
] as const;
export type MasteryStatus = (typeof masteryStatusValues)[number];

export const masteryStatusInfo: Record<
  MasteryStatus,
  { label: string; icon: string; description: string }
> = {
  no_evidence: {
    label: "No evidence yet",
    icon: "○",
    description: "No answers have been recorded for this skill.",
  },
  practising: {
    label: "Practising",
    icon: "◔",
    description: "You have answered some questions, but there is not enough evidence yet.",
  },
  proficient: {
    label: "Proficient",
    icon: "◑",
    description:
      "Recent answers are mostly right with enough evidence. Not yet checked after a gap, so not mastered.",
  },
  mastered: {
    label: "Mastered",
    icon: "●",
    description:
      "Strong recent accuracy, enough answers, and a correct review after a gap.",
  },
};

export type Confidence = "low" | "medium" | "high";
export type RetentionStatus = "unknown" | "holding" | "mixed" | "fading";

export type CompetencyState = {
  answers: number;
  correct: number;
  reviewAnswers: number;
  recentCount: number;
  recentAccuracy: number | null;
  confidence: Confidence;
  status: MasteryStatus;
  retention: RetentionStatus;
  /** What is still missing for the next status, in plain words. */
  missing: string[];
  explanation: string;
  lastAnswerAt: Date | null;
  /** Game answers recorded, and how many of them the cap lets count. */
  gameAnswers: number;
  gameCounted: number;
};

const pct = (n: number) => `${Math.round(n * 100)}%`;
const HOUR_MS = 60 * 60 * 1000;

function confidenceFor(count: number): Confidence {
  if (count >= masteryConfig.confidence.high) return "high";
  if (count >= masteryConfig.confidence.medium) return "medium";
  return "low";
}

function retentionFor(events: EvidenceEvent[]): RetentionStatus {
  const cfg = masteryConfig.retention;
  const reviews = events.filter((e) => e.source === "review");
  if (reviews.length < cfg.minReviewAnswers) return "unknown";
  const recent = reviews.slice(-cfg.window);
  const acc = recent.filter((e) => e.isCorrect).length / recent.length;
  if (acc >= cfg.holdingAccuracy) return "holding";
  if (acc < cfg.fadingBelow) return "fading";
  return "mixed";
}

/**
 * Turns the answers for one competency into a state with reasons.
 * `contentStatus` matters: experimental content cannot confer mastery.
 */
function computeCore(
  rawEvents: readonly EvidenceEvent[],
  contentStatus: ContentStatus = "provisional",
): CompetencyState {
  const sorted = [...rawEvents].sort((a, b) => a.at.getTime() - b.at.getTime());
  const structured = sorted.filter((e) => e.source !== "game");
  const games = sorted.filter((e) => e.source === "game");
  const gameCap = Math.floor(structured.length * masteryConfig.game.maxShare);
  const countedGames = gameCap > 0 ? games.slice(-gameCap) : [];
  const events = [...structured, ...countedGames].sort(
    (a, b) => a.at.getTime() - b.at.getTime(),
  );
  const answers = events.length;
  const correct = events.filter((e) => e.isCorrect).length;
  const reviewAnswers = events.filter((e) => e.source === "review").length;
  const recent = events.slice(-masteryConfig.recentWindow);
  const recentAccuracy =
    recent.length === 0
      ? null
      : recent.filter((e) => e.isCorrect).length / recent.length;
  const lastAnswerAt = events.at(-1)?.at ?? null;
  const retention = retentionFor(events);
  const confidence = confidenceFor(answers);

  const base = {
    answers, correct, reviewAnswers,
    recentCount: recent.length, recentAccuracy,
    confidence, retention, lastAnswerAt,
    gameAnswers: games.length,
    gameCounted: countedGames.length,
  };

  if (answers === 0) {
    return {
      ...base,
      status: "no_evidence",
      missing: ["Answer some practice questions."],
      explanation: "No answers have been recorded yet.",
    };
  }

  const p = masteryConfig.proficient;
  const m = masteryConfig.mastered;
  const acc = recentAccuracy ?? 0;

  const firstCorrect = events.find((e) => e.isCorrect);
  const spacedReview =
    firstCorrect !== undefined &&
    events.some(
      (e) =>
        e.isCorrect &&
        e.source === "review" &&
        e.at.getTime() - firstCorrect.at.getTime() >=
          m.spacedReviewGapHours * HOUR_MS,
    );

  const proficientOk = answers >= p.minAnswers && acc >= p.minRecentAccuracy;
  const masteredOk =
    answers >= m.minAnswers && acc >= m.minRecentAccuracy && spacedReview;

  if (masteredOk && contentStatus !== "experimental") {
    return {
      ...base,
      status: "mastered",
      missing: [],
      explanation: `Mastered: ${pct(acc)} of your last ${recent.length} answers were correct, over ${answers} answers, including a correct review after a gap.`,
    };
  }

  if (proficientOk) {
    const missing: string[] = [];
    if (answers < m.minAnswers)
      missing.push(`${m.minAnswers - answers} more answers (needs ${m.minAnswers}).`);
    if (acc < m.minRecentAccuracy)
      missing.push(`Recent accuracy of ${pct(m.minRecentAccuracy)} or more (now ${pct(acc)}).`);
    if (!spacedReview)
      missing.push(
        `A correct review at least ${m.spacedReviewGapHours} hours after your first correct answer.`,
      );
    if (contentStatus === "experimental")
      missing.unshift("This skill is built on experimental content, which cannot confer mastery.");
    return {
      ...base,
      status: "proficient",
      missing,
      explanation: `Proficient: ${pct(acc)} of your last ${recent.length} answers were correct. Mastery also needs spaced review.`,
    };
  }

  const missing: string[] = [];
  if (answers < p.minAnswers)
    missing.push(`${p.minAnswers - answers} more answers (needs ${p.minAnswers}).`);
  if (acc < p.minRecentAccuracy)
    missing.push(`Recent accuracy of ${pct(p.minRecentAccuracy)} or more (now ${pct(acc)}).`);
  return {
    ...base,
    status: "practising",
    missing,
    explanation: `Practising: ${correct} correct of ${answers} answers so far.`,
  };
}

/** Same as the core model, with a visible note about game evidence. */
export function computeCompetencyState(
  rawEvents: readonly EvidenceEvent[],
  contentStatus: ContentStatus = "provisional",
): CompetencyState {
  const st = computeCore(rawEvents, contentStatus);
  if (st.gameAnswers === 0) return st;
  const note =
    st.gameCounted === st.gameAnswers
      ? `${st.gameAnswers} game ${st.gameAnswers === 1 ? "answer" : "answers"} counted as supporting evidence.`
      : `${st.gameAnswers} game answers recorded; only ${st.gameCounted} count (games are capped at ${pct(masteryConfig.game.maxShare)} of your practice and review answers).`;
  return { ...st, explanation: `${st.explanation} ${note}` };
}

/** Skills a lesson may treat as "met" for suggestions (never a lock). */
export const isMet = (s: MasteryStatus) =>
  s === "proficient" || s === "mastered";
