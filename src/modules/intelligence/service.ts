import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { competencyEvidence, questionResponse } from "@/db/schema";
import { catalog } from "@/content/curriculum";
import {
  computeCompetencyState,
  type CompetencyState,
  type EvidenceEvent,
} from "./mastery";

/**
 * Evidence aggregation: reads every recorded answer and applies the pure
 * mastery model per competency. Every catalog competency is returned, so
 * "no evidence" is explicit rather than missing.
 */
export async function getCompetencyStates(
  ownerId: string,
): Promise<Map<string, CompetencyState>> {
  const rows = await getDb()
    .select({
      competencyId: competencyEvidence.competencyId,
      isCorrect: competencyEvidence.isCorrect,
      at: questionResponse.respondedAt,
      source: questionResponse.source,
    })
    .from(competencyEvidence)
    .innerJoin(questionResponse, eq(competencyEvidence.responseId, questionResponse.id))
    .where(eq(competencyEvidence.ownerId, ownerId));

  const events = new Map<string, EvidenceEvent[]>();
  for (const r of rows) {
    const list = events.get(r.competencyId) ?? [];
    list.push({ isCorrect: r.isCorrect, at: r.at, source: r.source });
    events.set(r.competencyId, list);
  }
  return new Map(
    catalog.competencies.map((c) => [
      c.id,
      computeCompetencyState(events.get(c.id) ?? [], c.status),
    ]),
  );
}
