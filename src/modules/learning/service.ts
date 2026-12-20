import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import {
  competencyEvidence,
  lessonProgress,
  questionResponse,
  reviewItem,
  reviewLog,
} from "@/db/schema";
import {
  applyPractice,
  initialState,
  schedule,
  type ReviewState,
} from "@/modules/review/scheduler";
import { catalog } from "@/content/curriculum";
import type { Evaluation } from "./evaluate";

export type LessonStatus = "not_started" | "in_progress" | "completed";

type Correct = Extract<Evaluation, { ok: true }>;

export type RecordedAnswer = {
  attemptNumber: number;
  responseId: string;
  /** When the question is next due; null if the schedule did not change. */
  nextDueAt: Date | null;
  /** False for "review anyway" answers on items that were not due. */
  scheduled: boolean;
};

const stateOf = (r: {
  ease: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
}): ReviewState => ({
  ease: r.ease,
  intervalDays: r.intervalDays,
  repetitions: r.repetitions,
  lapses: r.lapses,
});

/**
 * Saves one answer as a response plus one evidence row per competency the
 * item develops, marks the lesson as started, and updates the review
 * schedule. All writes go in one batch (a single transaction on Neon's HTTP
 * driver). `source` tells the mastery model where the answer came from.
 */
export async function recordAnswer(
  ownerId: string,
  questionId: string,
  selectedItemId: string,
  result: Correct,
  source: "practice" | "review" | "game" = "practice",
  now: Date = new Date(),
): Promise<RecordedAnswer> {
  const db = getDb();
  const [previous, existingRows] = await Promise.all([
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(questionResponse)
      .where(
        and(
          eq(questionResponse.ownerId, ownerId),
          eq(questionResponse.questionId, questionId),
        ),
      ),
    db
      .select()
      .from(reviewItem)
      .where(
        and(eq(reviewItem.ownerId, ownerId), eq(reviewItem.questionId, questionId)),
      )
      .limit(1),
  ]);
  const attemptNumber = (previous[0]?.n ?? 0) + 1;
  const existing = existingRows[0] ?? null;

  const item = catalog.items.find((i) => i.id === result.itemId);
  const competencyIds = item?.competencyIds ?? [];
  const responseId = randomUUID();

  // Decide the schedule change (pure code in the review module).
  let next: { state: ReviewState; dueAt: Date } | null = null;
  let scheduled = true;
  const beforeState = existing ? stateOf(existing) : initialState;
  if (source === "game") {
    // Games never create or move review schedules (specification 4.5: they
    // are supporting evidence only).
    scheduled = false;
  } else if (source === "practice") {
    next = applyPractice(existing ? stateOf(existing) : null, result.correct, now);
  } else {
    const due = existing === null || existing.dueAt.getTime() <= now.getTime();
    scheduled = due || !result.correct;
    if (scheduled) next = schedule(beforeState, result.correct ? "good" : "again", now);
  }

  const writes: unknown[] = [
    db.insert(questionResponse).values({
      id: responseId,
      ownerId,
      lessonId: result.lessonId,
      questionId,
      questionKind: result.kind as "sound" | "character" | "meaning",
      itemId: result.itemId,
      selectedItemId,
      source,
      isCorrect: result.correct,
      attemptNumber,
    }),
  ];
  if (competencyIds.length > 0) {
    writes.push(
      db.insert(competencyEvidence).values(
        competencyIds.map((competencyId) => ({
          ownerId,
          competencyId,
          responseId,
          isCorrect: result.correct,
        })),
      ),
    );
  }
  // Starting practice marks the lesson in progress; never undoes "completed".
  // Games do not touch lesson progress: they must never gate or move the path.
  if (source !== "game") {
    writes.push(
      db
        .insert(lessonProgress)
        .values({ ownerId, lessonId: result.lessonId })
        .onConflictDoNothing(),
    );
  }
  if (next) {
    writes.push(
      db
        .insert(reviewItem)
        .values({
          ownerId,
          questionId,
          lessonId: result.lessonId,
          itemId: result.itemId,
          ...next.state,
          dueAt: next.dueAt,
          lastReviewedAt: source === "review" ? now : null,
        })
        .onConflictDoUpdate({
          target: [reviewItem.ownerId, reviewItem.questionId],
          set: {
            ...next.state,
            dueAt: next.dueAt,
            ...(source === "review" ? { lastReviewedAt: now } : {}),
          },
        }),
    );
  }
  if (source === "review") {
    const after = next?.state ?? beforeState;
    writes.push(
      db.insert(reviewLog).values({
        ownerId,
        questionId,
        responseId,
        grade: result.correct ? "good" : "again",
        scheduled,
        easeBefore: beforeState.ease,
        intervalBefore: beforeState.intervalDays,
        repetitionsBefore: beforeState.repetitions,
        lapsesBefore: beforeState.lapses,
        easeAfter: after.ease,
        intervalAfter: after.intervalDays,
        repetitionsAfter: after.repetitions,
        lapsesAfter: after.lapses,
        dueAtAfter: next?.dueAt ?? existing?.dueAt ?? now,
        reviewedAt: now,
      }),
    );
  }

  await db.batch(writes as unknown as Parameters<typeof db.batch>[0]);
  return {
    attemptNumber,
    responseId,
    nextDueAt: next?.dueAt ?? null,
    scheduled,
  };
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
