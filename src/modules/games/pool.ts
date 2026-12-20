import type { Catalog, LearningItem } from "@/modules/curriculum/schema";

/**
 * Which items a game may use (specification 4.5): content the learner has
 * already met, never a flood of unintroduced material.
 *
 * - familiar: items from lessons you have started (low pressure).
 * - challenge: items you have answered at least twice.
 * - mastery: items whose skills you have demonstrated (proficient or better).
 */
export const gameBandValues = ["familiar", "challenge", "mastery"] as const;
export type GameBand = (typeof gameBandValues)[number];

export const gameBandInfo: Record<GameBand, { label: string; description: string }> = {
  familiar: {
    label: "Familiar",
    description: "Items from lessons you have started. Low pressure.",
  },
  challenge: {
    label: "Challenge",
    description: "Items you have already answered at least twice.",
  },
  mastery: {
    label: "Mastery Challenge",
    description: "Mixed items from skills you have already demonstrated.",
  },
};

export const isGameBand = (v: unknown): v is GameBand =>
  typeof v === "string" && (gameBandValues as readonly string[]).includes(v);

export type PoolContext = {
  startedLessonIds: ReadonlySet<string>;
  attemptsByItem: ReadonlyMap<string, number>;
  metCompetencyIds: ReadonlySet<string>;
  /** Optional: restrict to one lesson (lesson mini-game). */
  lessonId?: string | null;
};

export const MIN_POOL = 4;

export function buildPool(
  catalog: Catalog,
  band: GameBand,
  ctx: PoolContext,
): LearningItem[] {
  return catalog.items.filter((i) => {
    if (ctx.lessonId && i.lessonId !== ctx.lessonId) return false;
    if (band === "mastery")
      return i.competencyIds.every((c) => ctx.metCompetencyIds.has(c));
    if (!ctx.startedLessonIds.has(i.lessonId)) return false;
    if (band === "challenge") return (ctx.attemptsByItem.get(i.id) ?? 0) >= 2;
    return true;
  });
}

/** Why a pool is too small, in plain words. */
export function poolMessage(band: GameBand, size: number): string {
  if (size >= MIN_POOL) return "";
  if (band === "mastery")
    return "Mastery Challenge needs items from skills you have demonstrated. Keep practising and reviewing first.";
  if (band === "challenge")
    return "Challenge needs items you have answered at least twice. Try Familiar, or practise a lesson first.";
  return "Start a lesson and answer a few practice questions first; games only use material you have met.";
}
