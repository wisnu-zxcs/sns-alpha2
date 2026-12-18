import type { Competency, Lesson } from "./schema";

/**
 * Lesson availability from competency prerequisites.
 *
 * Specification 3.3 asks for competency prerequisites rather than a global
 * lock, and 4.2 lets the learner revisit anything. So this never blocks a
 * lesson: it says whether the learner is "ready" or whether other
 * competencies are "suggested first", and explains why (specification 5.4).
 *
 * `metCompetencyIds` will come from the mastery model in a later phase. Until
 * learner evidence exists it is empty, so nothing is claimed as met.
 */

export type AvailabilityState = "ready" | "suggested_after";

export type LessonAvailability = {
  state: AvailabilityState;
  /** Direct prerequisites of what the lesson teaches, excluding its own. */
  prerequisites: Competency[];
  unmet: Competency[];
  reason: string;
};

export function lessonPrerequisites(
  lesson: Pick<Lesson, "competencyIds">,
  competencies: readonly Competency[],
): Competency[] {
  const byId = new Map(competencies.map((c) => [c.id, c]));
  const taught = new Set(lesson.competencyIds);
  const seen = new Set<string>();
  const result: Competency[] = [];
  for (const id of lesson.competencyIds) {
    for (const preId of byId.get(id)?.prerequisiteIds ?? []) {
      if (taught.has(preId) || seen.has(preId)) continue;
      const pre = byId.get(preId);
      if (!pre) continue;
      seen.add(preId);
      result.push(pre);
    }
  }
  return result;
}

const titles = (list: readonly Competency[]) =>
  list.map((c) => c.title).join("; ");

export function evaluateLesson(
  lesson: Pick<Lesson, "competencyIds">,
  competencies: readonly Competency[],
  metCompetencyIds: ReadonlySet<string> = new Set(),
): LessonAvailability {
  const prerequisites = lessonPrerequisites(lesson, competencies);
  const unmet = prerequisites.filter((p) => !metCompetencyIds.has(p.id));

  if (prerequisites.length === 0) {
    return {
      state: "ready",
      prerequisites,
      unmet,
      reason: "No prerequisites. You can start here at any time.",
    };
  }
  if (unmet.length === 0) {
    return {
      state: "ready",
      prerequisites,
      unmet,
      reason: `Ready: you have met its prerequisites (${titles(prerequisites)}).`,
    };
  }
  return {
    state: "suggested_after",
    prerequisites,
    unmet,
    reason: `Suggested after: ${titles(unmet)}. You can still open it; these have not been demonstrated yet.`,
  };
}
