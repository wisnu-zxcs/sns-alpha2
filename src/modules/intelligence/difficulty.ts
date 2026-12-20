import type { CompetencyState } from "./mastery";

/**
 * Difficulty rules (specification 5.3): raise difficulty only after enough
 * evidence, scaffold after repeated failure, ignore a single mistake.
 */
export const difficultyConfig = {
  support: { minRecent: 4, accuracyBelow: 0.6 },
  challenge: { minAnswers: 10, accuracyAtLeast: 0.9 },
} as const;

export type DifficultyLevel = "support" | "standard" | "challenge";

export const difficultyInfo: Record<DifficultyLevel, { label: string; description: string }> = {
  support: {
    label: "Extra support",
    description: "Recognition questions and more repeats, because recent answers have often been wrong.",
  },
  standard: {
    label: "Standard",
    description: "A normal mix of questions.",
  },
  challenge: {
    label: "Challenge",
    description: "Recall questions first, because recent answers are consistently right with enough evidence.",
  },
};

export type DifficultyDecision = { level: DifficultyLevel; reason: string };

export function decideDifficulty(state: CompetencyState): DifficultyDecision {
  const s = difficultyConfig.support;
  const c = difficultyConfig.challenge;
  const acc = state.recentAccuracy;

  if (state.answers === 0 || acc === null)
    return { level: "standard", reason: "No evidence yet, so a standard mix." };

  if (state.recentCount >= s.minRecent && acc < s.accuracyBelow)
    return {
      level: "support",
      reason: `Recent accuracy is ${Math.round(acc * 100)}% over ${state.recentCount} answers, so more support is offered.`,
    };

  if (
    state.answers >= c.minAnswers &&
    acc >= c.accuracyAtLeast &&
    (state.status === "proficient" || state.status === "mastered")
  )
    return {
      level: "challenge",
      reason: `Recent accuracy is ${Math.round(acc * 100)}% over ${state.answers} answers, so harder recall questions are offered.`,
    };

  return { level: "standard", reason: "Not enough of a pattern to change the level." };
}
