import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  competencyEvidence,
  lessonProgress,
  questionResponse,
} from "@/db/schema";
import { catalog } from "@/content/curriculum";
import type { Evaluation } from "./evaluate";

export type LessonStatus = "not_started" | "in_progress" | "completed";

type Correct = Extract<Evaluation, { ok: true }>;

/**
 * Saves one answer as a response plus one evidence row per competency the
 * item develops, and marks the lesson as started. All writes go in one batch
 * (a single transaction on Neon's HTTP driver).
 */
export async function recordAnswer(
  ownerId: string,
  questionId: string,
  selectedItemId: string,
  result: Correct,
): Promise<{ attemptNumber: number }> {
  const db = getDb();
  const previous = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(questionResponse)
    .where(
      and(
        eq(questionResponse.ownerId, ownerId),
        eq(questionResponse.questionId, questionId),
      ),
    );
  const attemptNumber = (previous[0]?.n ?? 0) + 1;

  const item = catalog.items.find((i) => i.id === result.itemId);
  const competencyIds = item?.competencyIds ?? [];
  const responseId = randomUUID();

  const writes = [
    db.insert(questionResponse).values({
      id: responseId,
      ownerId,
      lessonId: result.lessonId,
      questionId,
      questionKind: result.kind as "sound" | "character" | "meaning",
      itemId: result.itemId,
      selectedItemId,
      isCorrect: result.correct,
      attemptNumber,
    }),
    ...(competencyIds.length > 0
      ? [
          db.insert(competencyEvidence).values(
            competencyIds.map((competencyId) => ({
              ownerId,
              competencyId,
              responseId,
              isCorrect: result.correct,
            })),
          ),
        ]
      : []),
    // Starting practice marks the lesson in progress; never undoes "completed".
    db
      .insert(lessonProgress)
      .values({ ownerId, lessonId: result.lessonId })
      .onConflictDoNothing(),
  ] as const;

  await db.batch(writes as unknown as Parameters<typeof db.batch>[0]);
  return { attemptNumber };
}

export async function markLessonComplete(
  ownerId: string,
  lessonId: string,
): Promise<void> {
  const now = new Date();
  await getDb()
    .insert(lessonProgress)
    .values({ ownerId, lessonId, status: "completed", completedAt: now })
    .onConflictDoUpdate({
      target: [lessonProgress.ownerId, lessonProgress.lessonId],
      set: { status: "completed", completedAt: now, updatedAt: now },
    });
}

export async function markLessonInProgress(
  ownerId: string,
  lessonId: string,
): Promise<void> {
  const now = new Date();
  await getDb()
    .insert(lessonProgress)
    .values({ ownerId, lessonId })
    .onConflictDoUpdate({
      target: [lessonProgress.ownerId, lessonProgress.lessonId],
      set: { status: "in_progress", completedAt: null, updatedAt: now },
    });
}

export async function getLessonStatuses(
  ownerId: string,
): Promise<Map<string, LessonStatus>> {
  const rows = await getDb()
    .select({ lessonId: lessonProgress.lessonId, status: lessonProgress.status })
    .from(lessonProgress)
    .where(eq(lessonProgress.ownerId, ownerId));
  return new Map(rows.map((r) => [r.lessonId, r.status]));
}

export type QuestionStats = { attempts: number; everCorrect: boolean };

/** Per-question history for one lesson. */
export async function getQuestionStats(
  ownerId: string,
  lessonId: string,
): Promise<Map<string, QuestionStats>> {
  const rows = await getDb()
    .select({
      questionId: questionResponse.questionId,
      attempts: sql<number>`count(*)::int`,
      everCorrect: sql<boolean>`bool_or(${questionResponse.isCorrect})`,
    })
    .from(questionResponse)
    .where(
      and(
        eq(questionResponse.ownerId, ownerId),
        eq(questionResponse.lessonId, lessonId),
      ),
    )
    .groupBy(questionResponse.questionId);
  return new Map(
    rows.map((r) => [
      r.questionId,
      { attempts: r.attempts, everCorrect: r.everCorrect },
    ]),
  );
}

export type EvidenceSummary = { answers: number; correct: number };

/**
 * Raw evidence counts per competency. These are not mastery: a mastery model
 * (recency, spacing, difficulty) arrives in a later phase.
 */
export async function getEvidenceByCompetency(
  ownerId: string,
): Promise<Map<string, EvidenceSummary>> {
  const rows = await getDb()
    .select({
      competencyId: competencyEvidence.competencyId,
      answers: sql<number>`count(*)::int`,
      correct: sql<number>`count(*) filter (where ${competencyEvidence.isCorrect})::int`,
    })
    .from(competencyEvidence)
    .where(eq(competencyEvidence.ownerId, ownerId))
    .groupBy(competencyEvidence.competencyId);
  return new Map(
    rows.map((r) => [r.competencyId, { answers: r.answers, correct: r.correct }]),
  );
}
