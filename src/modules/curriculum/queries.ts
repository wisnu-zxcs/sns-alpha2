import { evaluateLesson, type LessonAvailability } from "./availability";
import type {
  Catalog,
  Competency,
  ContentStatus,
  CurriculumModule,
  Lesson,
  LearningItem,
  Stage,
  Unit,
} from "./schema";

const byOrder = <T extends { order: number }>(list: readonly T[]) =>
  [...list].sort((a, b) => a.order - b.order);

export type UnitNode = { unit: Unit; lessons: Lesson[] };
export type ModuleNode = { module: CurriculumModule; units: UnitNode[] };
export type StageNode = { stage: Stage; modules: ModuleNode[] };

export function curriculumTree(catalog: Catalog): StageNode[] {
  return byOrder(catalog.stages).map((stage) => ({
    stage,
    modules: byOrder(catalog.modules.filter((m) => m.stageId === stage.id)).map(
      (module) => ({
        module,
        units: byOrder(catalog.units.filter((u) => u.moduleId === module.id)).map(
          (unit) => ({
            unit,
            lessons: byOrder(catalog.lessons.filter((l) => l.unitId === unit.id)),
          }),
        ),
      }),
    ),
  }));
}

export function findLesson(catalog: Catalog, id: string): Lesson | undefined {
  return catalog.lessons.find((l) => l.id === id);
}

export function lessonItems(catalog: Catalog, lessonId: string): LearningItem[] {
  return byOrder(catalog.items.filter((i) => i.lessonId === lessonId));
}

export function lessonCompetencies(
  catalog: Catalog,
  lesson: Pick<Lesson, "competencyIds">,
): Competency[] {
  return lesson.competencyIds
    .map((id) => catalog.competencies.find((c) => c.id === id))
    .filter((c): c is Competency => c !== undefined);
}

export function lessonsTeaching(catalog: Catalog, competencyId: string): Lesson[] {
  return catalog.lessons.filter((l) => l.competencyIds.includes(competencyId));
}

export function availabilityFor(
  catalog: Catalog,
  lesson: Lesson,
  met: ReadonlySet<string> = new Set(),
): LessonAvailability {
  return evaluateLesson(lesson, catalog.competencies, met);
}

/** Counts of content by status, so the UI can be honest about review state. */
export function statusCounts(catalog: Catalog): Record<ContentStatus, number> {
  const counts: Record<ContentStatus, number> = {
    verified: 0,
    reviewed_practice: 0,
    provisional: 0,
    experimental: 0,
  };
  for (const e of [
    ...catalog.stages,
    ...catalog.modules,
    ...catalog.units,
    ...catalog.lessons,
    ...catalog.items,
    ...catalog.competencies,
  ])
    counts[e.status] += 1;
  return counts;
}
