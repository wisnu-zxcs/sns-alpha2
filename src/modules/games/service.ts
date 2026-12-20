import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { lessonProgress, questionResponse } from "@/db/schema";
import { catalog } from "@/content/curriculum";
import { isMet } from "@/modules/intelligence/mastery";
import { getCompetencyStates } from "@/modules/intelligence/service";
import { buildPool, type GameBand } from "./pool";

/** Everything a game needs to pick items, loaded from the learner's evidence. */
export async function getGamePool(
  ownerId: string,
  band: GameBand,
  lessonId: string | null,
) {
  const db = getDb();
  const [progress, attempts, states] = await Promise.all([
    db.select({ lessonId: lessonProgress.lessonId }).from(lessonProgress).where(eq(lessonProgress.ownerId, ownerId)),
    db
      .select({ itemId: questionResponse.itemId, n: sql<number>`count(*)::int` })
      .from(questionResponse)
      .where(eq(questionResponse.ownerId, ownerId))
      .groupBy(questionResponse.itemId),
    getCompetencyStates(ownerId),
  ]);
  const started = new Set(progress.map((p) => p.lessonId));
  for (const a of attempts) {
    const item = catalog.items.find((i) => i.id === a.itemId);
    if (item) started.add(item.lessonId);
  }
  return buildPool(catalog, band, {
    startedLessonIds: started,
    attemptsByItem: new Map(attempts.map((a) => [a.itemId, a.n])),
    metCompetencyIds: new Set([...states].filter(([, s]) => isMet(s.status)).map(([id]) => id)),
    lessonId,
  });
}
