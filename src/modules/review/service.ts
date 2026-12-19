import { and, asc, eq, gt, lte, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { reviewItem, reviewLog } from "@/db/schema";
import { catalog } from "@/content/curriculum";
import { findQuestion, type Question } from "@/modules/learning/questions";
import { schedule, type Grade, isOftenForgotten } from "./scheduler";

export const SESSION_SIZE = 10;

export type CompetencyReviewSummary = {
  competencyId: string;
  items: number;
  dueNow: number;
  nextDueAt: Date | null;
  oftenForgotten: number;
};

export type ReviewSummary = {
  total: number;
  dueNow: number;
  nextDueAt: Date | null;
  reviewedLast24h: number;
  oftenForgotten: number;
  byCompetency: CompetencyReviewSummary[];
};

export async function getReviewSummary(
  ownerId: string,
  now: Date = new Date(),
): Promise<ReviewSummary> {
  const db = getDb();
  const [items, logged] = await Promise.all([
    db.select().from(reviewItem).where(eq(reviewItem.ownerId, ownerId)),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(reviewLog)
      .where(
        and(
          eq(reviewLog.ownerId, ownerId),
          gt(reviewLog.reviewedAt, new Date(now.getTime() - 24 * 3600 * 1000)),
        ),
      ),
  ]);

  const byComp = new Map<string, CompetencyReviewSummary>();
  for (const r of items) {
    const item = catalog.items.find((i) => i.id === r.itemId);
    for (const cid of item?.competencyIds ?? []) {
      const entry =
        byComp.get(cid) ??
        { competencyId: cid, items: 0, dueNow: 0, nextDueAt: null, oftenForgotten: 0 };
      entry.items += 1;
      const due = r.dueAt.getTime() <= now.getTime();
      if (due) entry.dueNow += 1;
      else if (!entry.nextDueAt || r.dueAt < entry.nextDueAt) entry.nextDueAt = r.dueAt;
      if (isOftenForgotten(r.lapses)) entry.oftenForgotten += 1;
      byComp.set(cid, entry);
    }
  }
  const upcoming = items
    .filter((r) => r.dueAt.getTime() > now.getTime())
    .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())[0];

  return {
    total: items.length,
    dueNow: items.filter((r) => r.dueAt.getTime() <= now.getTime()).length,
    nextDueAt: upcoming?.dueAt ?? null,
    reviewedLast24h: logged[0]?.n ?? 0,
    oftenForgotten: items.filter((r) => isOftenForgotten(r.lapses)).length,
    byCompetency: [...byComp.values()],
  };
}

async function questionsFor(rows: { questionId: string }[]): Promise<Question[]> {
  return rows
    .map((r) => findQuestion(catalog, r.questionId))
    .filter((q): q is Question => q !== undefined);
}

/** Questions that are due, oldest first. */
export async function getDueQuestions(
  ownerId: string,
  now: Date = new Date(),
  limit = SESSION_SIZE,
): Promise<Question[]> {
  const rows = await getDb()
    .select({ questionId: reviewItem.questionId })
    .from(reviewItem)
    .where(and(eq(reviewItem.ownerId, ownerId), lte(reviewItem.dueAt, now)))
    .orderBy(asc(reviewItem.dueAt))
    .limit(limit);
  return questionsFor(rows);
}

/** "Review anyway": the soonest items that are not due yet. */
export async function getExtraQuestions(
  ownerId: string,
  now: Date = new Date(),
  limit = SESSION_SIZE,
): Promise<Question[]> {
  const rows = await getDb()
    .select({ questionId: reviewItem.questionId })
    .from(reviewItem)
    .where(and(eq(reviewItem.ownerId, ownerId), gt(reviewItem.dueAt, now)))
    .orderBy(asc(reviewItem.dueAt))
    .limit(limit);
  return questionsFor(rows);
}

export type RateOutcome =
  | { ok: true; nextDueAt: Date }
  | { ok: false; message: string };

/**
 * After a correct review answer the learner may say it felt Hard, Good or
 * Easy. This recomputes the schedule from the state recorded before the
 * answer, so rating twice or rating a stale answer cannot compound.
 */
export async function rateReview(
  ownerId: string,
  responseId: string,
  confidence: Extract<Grade, "hard" | "good" | "easy">,
): Promise<RateOutcome> {
  const db = getDb();
  const logs = await db
    .select()
    .from(reviewLog)
    .where(and(eq(reviewLog.responseId, responseId), eq(reviewLog.ownerId, ownerId)))
    .limit(1);
  const log = logs[0];
  if (!log || !log.scheduled || log.confidenceSet || log.grade !== "good")
    return { ok: false, message: "That review cannot be rated." };

  const items = await db
    .select()
    .from(reviewItem)
    .where(and(eq(reviewItem.ownerId, ownerId), eq(reviewItem.questionId, log.questionId)))
    .limit(1);
  const current = items[0];
  if (
    !current ||
    current.dueAt.getTime() !== log.dueAtAfter.getTime() ||
    current.repetitions !== log.repetitionsAfter
  )
    return { ok: false, message: "That review is out of date." };

  const next = schedule(
    {
      ease: log.easeBefore,
      intervalDays: log.intervalBefore,
      repetitions: log.repetitionsBefore,
      lapses: log.lapsesBefore,
    },
    confidence,
    log.reviewedAt,
  );

  await db.batch([
    db
      .update(reviewItem)
      .set({ ...next.state, dueAt: next.dueAt })
      .where(and(eq(reviewItem.ownerId, ownerId), eq(reviewItem.questionId, log.questionId))),
    db
      .update(reviewLog)
      .set({
        grade: confidence,
        confidenceSet: true,
        easeAfter: next.state.ease,
        intervalAfter: next.state.intervalDays,
        repetitionsAfter: next.state.repetitions,
        lapsesAfter: next.state.lapses,
        dueAtAfter: next.dueAt,
      })
      .where(eq(reviewLog.id, log.id)),
  ]);
  return { ok: true, nextDueAt: next.dueAt };
}
