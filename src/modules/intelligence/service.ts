import { and, eq, lte } from "drizzle-orm";
import { getDb } from "@/db";
import { competencyEvidence, questionResponse, reviewItem } from "@/db/schema";
import { catalog } from "@/content/curriculum";
import {
  buildLessonQuestions,
  findQuestion,
  parseQuestionId,
  type Question,
} from "@/modules/learning/questions";
import { getLessonStatuses, type LessonStatus } from "@/modules/learning/service";
import { getReviewSummary, type ReviewSummary } from "@/modules/review/service";
import { computeActivity, computeCoverage, type Activity, type Coverage } from "./activity";
import { decideDifficulty, type DifficultyDecision } from "./difficulty";
import { classifyAll, type QuestionError } from "./errors";
import {
  computeCompetencyState,
  isMet,
  type CompetencyState,
  type EvidenceEvent,
} from "./mastery";
import { recommend, type Recommendation } from "./recommend";
import { byTime, dayKey, type ResponseRecord } from "./records";
import {
  selectPractice,
  type Pick,
  type SelectionCandidate,
  type SkillContext,
} from "./selection";
import { computeWeakness, type Weakness } from "./weakness";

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

// ---------------------------------------------------------------------------
// Learning Intelligence snapshot and weakness-aware practice
// ---------------------------------------------------------------------------

async function loadRecords(ownerId: string): Promise<ResponseRecord[]> {
  const rows = await getDb()
    .select({
      questionId: questionResponse.questionId,
      itemId: questionResponse.itemId,
      selectedItemId: questionResponse.selectedItemId,
      lessonId: questionResponse.lessonId,
      isCorrect: questionResponse.isCorrect,
      at: questionResponse.respondedAt,
      source: questionResponse.source,
    })
    .from(questionResponse)
    .where(eq(questionResponse.ownerId, ownerId));
  const out: ResponseRecord[] = [];
  for (const r of rows) {
    // Weakness, errors and recommendations use structured evidence only;
    // low-pressure game answers are supporting evidence in mastery (capped).
    if (r.source === "game") continue;
    const parsed = parseQuestionId(r.questionId);
    if (!parsed) continue;
    out.push({ ...r, source: r.source, kind: parsed.kind });
  }
  return out.sort(byTime);
}

const itemCompetencies = new Map(
  catalog.items.map((i) => [i.id, i.competencyIds] as const),
);

function groupByCompetency(records: readonly ResponseRecord[]) {
  const by = new Map<string, ResponseRecord[]>();
  for (const r of records)
    for (const cid of itemCompetencies.get(r.itemId) ?? [])
      by.set(cid, [...(by.get(cid) ?? []), r]);
  return by;
}

export type ErrorFinding = QuestionError & {
  prompt: string;
  competencyTitles: string[];
  confusedWithText: string | null;
};

export type IntelligenceSnapshot = {
  now: Date;
  states: Map<string, CompetencyState>;
  weaknesses: Map<string, Weakness>;
  difficulties: Map<string, DifficultyDecision>;
  errors: ErrorFinding[];
  recommendations: Recommendation[];
  activity: Activity;
  coverage: Coverage;
  review: ReviewSummary;
  lessonStatuses: Map<string, LessonStatus>;
};

export async function getIntelligenceSnapshot(
  ownerId: string,
  now: Date = new Date(),
): Promise<IntelligenceSnapshot> {
  const [records, states, review, lessonStatuses] = await Promise.all([
    loadRecords(ownerId),
    getCompetencyStates(ownerId),
    getReviewSummary(ownerId, now),
    getLessonStatuses(ownerId),
  ]);
  const byComp = groupByCompetency(records);
  const dueBy = new Map(review.byCompetency.map((c) => [c.competencyId, c.dueNow]));

  const weaknesses = new Map<string, Weakness>();
  const difficulties = new Map<string, DifficultyDecision>();
  for (const c of catalog.competencies) {
    const st = states.get(c.id)!;
    weaknesses.set(
      c.id,
      computeWeakness(byComp.get(c.id) ?? [], st, dueBy.get(c.id) ?? 0),
    );
    difficulties.set(c.id, decideDifficulty(st));
  }

  const itemById = new Map(catalog.items.map((i) => [i.id, i]));
  const compTitle = new Map(catalog.competencies.map((c) => [c.id, c.title]));
  const errors: ErrorFinding[] = classifyAll(records)
    .map((e) => {
      const q = findQuestion(catalog, e.questionId);
      const item = itemById.get(parseQuestionId(e.questionId)?.itemId ?? "");
      return {
        ...e,
        prompt: q ? `${q.prompt}${q.promptJa ? ` ${q.promptJa}` : ""}` : e.questionId,
        competencyTitles: (item?.competencyIds ?? []).map((id) => compTitle.get(id) ?? id),
        confusedWithText: e.confusedWith ? (itemById.get(e.confusedWith)?.text ?? null) : null,
      };
    })
    .sort(
      (a, b) =>
        Number(b.certainty === "supported") - Number(a.certainty === "supported") ||
        b.wrongCount - a.wrongCount,
    )
    .slice(0, 8);

  return {
    now, states, weaknesses, difficulties, errors,
    recommendations: recommend({
      catalog, states, weaknesses, lessonStatuses,
      dueReviews: review.dueNow, totalAnswers: records.length,
    }),
    activity: computeActivity(records, now),
    coverage: computeCoverage(states),
    review, lessonStatuses,
  };
}

export type PracticeQuestion = { question: Question; pick: Pick };

/** Builds today's weakness-aware session from lessons the learner has begun. */
export async function getPracticeSession(
  ownerId: string,
  now: Date = new Date(),
): Promise<{ items: PracticeQuestion[]; eligibleLessons: number }> {
  const [snapshot, records, dueRows] = await Promise.all([
    getIntelligenceSnapshot(ownerId, now),
    loadRecords(ownerId),
    getDb()
      .select({ questionId: reviewItem.questionId })
      .from(reviewItem)
      .where(and(eq(reviewItem.ownerId, ownerId), lte(reviewItem.dueAt, now))),
  ]);
  const due = new Set(dueRows.map((r) => r.questionId));
  const evidenceLessons = new Set(records.map((r) => r.lessonId));
  const eligible = catalog.lessons.filter(
    (l) => snapshot.lessonStatuses.has(l.id) || evidenceLessons.has(l.id),
  );

  const history = new Map<string, ResponseRecord[]>();
  for (const r of records) history.set(r.questionId, [...(history.get(r.questionId) ?? []), r]);

  const questions = new Map<string, Question>();
  const candidates: SelectionCandidate[] = [];
  for (const lesson of eligible) {
    for (const q of buildLessonQuestions(catalog, lesson.id)) {
      questions.set(q.id, q);
      const h = history.get(q.id) ?? [];
      const item = catalog.items.find((i) => i.id === q.itemId);
      candidates.push({
        questionId: q.id,
        itemId: q.itemId,
        kind: q.kind,
        competencyIds: item?.competencyIds ?? [],
        attempts: h.length,
        lastAnsweredAt: h.at(-1)?.at ?? null,
        recentlyWrong: h.slice(-3).some((r) => !r.isCorrect),
        dueForReview: due.has(q.id),
        itemIsKana: item?.kind === "kana",
      });
    }
  }

  const ctx = new Map<string, SkillContext>();
  for (const c of catalog.competencies) {
    const w = snapshot.weaknesses.get(c.id)!;
    const st = snapshot.states.get(c.id)!;
    ctx.set(c.id, {
      weakness: w.level,
      weaknessText: w.signals.find((s) => s.id !== "overdue_reviews")?.text ?? null,
      difficulty: snapshot.difficulties.get(c.id)!.level,
      strong: isMet(st.status),
    });
  }

  const picks = selectPractice(candidates, ctx, now, dayKey(now));
  return {
    eligibleLessons: eligible.length,
    items: picks.map((pick) => ({ question: questions.get(pick.questionId)!, pick })),
  };
}
