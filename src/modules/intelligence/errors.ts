import { byTime, type ResponseRecord } from "./records";

/**
 * Error taxonomy (specification 5.5). A label is given only when the
 * evidence supports it. Anything else is "unknown": the system does not
 * pretend to know why an answer was wrong.
 */
export const errorTypeValues = [
  "misinterpretation",
  "memory_lapse",
  "knowledge_gap",
  "careless",
  "unknown",
] as const;
export type ErrorType = (typeof errorTypeValues)[number];

export const errorTypeInfo: Record<ErrorType, { label: string; description: string }> = {
  misinterpretation: {
    label: "Confusion between two items",
    description: "You repeatedly picked the same wrong answer for this question.",
  },
  memory_lapse: {
    label: "Memory lapse",
    description: "You answered this correctly before, then missed it after a gap.",
  },
  knowledge_gap: {
    label: "Knowledge gap",
    description: "You have missed this more than once and have not answered it correctly yet.",
  },
  careless: {
    label: "Possibly careless",
    description:
      "One miss on a question you usually get right. This is a guess, not a finding.",
  },
  unknown: {
    label: "Unknown / not enough evidence",
    description: "Too little evidence to say why. One miss is not a pattern.",
  },
};

export type QuestionError = {
  questionId: string;
  type: ErrorType;
  /** "supported" when a rule found direct evidence; otherwise "uncertain". */
  certainty: "supported" | "uncertain";
  detail: string;
  wrongCount: number;
  /** For confusion: the item picked in place of the right one. */
  confusedWith?: string;
};

export const errorConfig = {
  /** Only misses within this many latest attempts count as active. */
  activeWindow: 3,
  confusionRepeats: 2,
  memoryLapseGapHours: 20,
  carelessMinCorrect: 3,
} as const;

const HOUR_MS = 3600 * 1000;

/** Classifies the current error pattern for one question, or null if none. */
export function classifyQuestionErrors(
  rawRecords: readonly ResponseRecord[],
): QuestionError | null {
  const records = [...rawRecords].sort(byTime);
  if (records.length === 0) return null;
  const cfg = errorConfig;
  const questionId = records[0].questionId;

  const latest = records.slice(-cfg.activeWindow);
  if (!latest.some((r) => !r.isCorrect)) return null;

  const wrongs = records.filter((r) => !r.isCorrect);
  const corrects = records.filter((r) => r.isCorrect);
  const lastWrong = wrongs[wrongs.length - 1];

  // 1. The same wrong answer picked repeatedly.
  const picks = new Map<string, number>();
  for (const w of wrongs) picks.set(w.selectedItemId, (picks.get(w.selectedItemId) ?? 0) + 1);
  const [topPick, topCount] = [...picks.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topCount >= cfg.confusionRepeats) {
    return {
      questionId, type: "misinterpretation", certainty: "supported",
      detail: `You chose the same wrong answer ${topCount} times.`,
      wrongCount: wrongs.length, confusedWith: topPick,
    };
  }

  // 2. Right before, wrong after a gap.
  const earlierCorrect = corrects.find(
    (c) => lastWrong.at.getTime() - c.at.getTime() >= cfg.memoryLapseGapHours * HOUR_MS,
  );
  if (earlierCorrect) {
    return {
      questionId, type: "memory_lapse", certainty: "supported",
      detail: "Answered correctly earlier, then missed after a gap.",
      wrongCount: wrongs.length,
    };
  }

  // 3. Missed more than once, never right.
  if (wrongs.length >= 2 && corrects.length === 0) {
    return {
      questionId, type: "knowledge_gap", certainty: "supported",
      detail: `Missed ${wrongs.length} times with no correct answer yet.`,
      wrongCount: wrongs.length,
    };
  }

  // 4. A single slip on a question usually answered correctly (a guess).
  if (wrongs.length === 1 && corrects.length >= cfg.carelessMinCorrect) {
    return {
      questionId, type: "careless", certainty: "uncertain",
      detail: "One miss among several correct answers.",
      wrongCount: 1,
    };
  }

  return {
    questionId, type: "unknown", certainty: "uncertain",
    detail: "Not enough evidence to say why.",
    wrongCount: wrongs.length,
  };
}

/** Group records by question and classify each. */
export function classifyAll(records: readonly ResponseRecord[]): QuestionError[] {
  const by = new Map<string, ResponseRecord[]>();
  for (const r of records) by.set(r.questionId, [...(by.get(r.questionId) ?? []), r]);
  return [...by.values()]
    .map(classifyQuestionErrors)
    .filter((e): e is QuestionError => e !== null);
}
