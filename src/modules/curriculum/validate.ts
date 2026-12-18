import { findCycle, transitivePrerequisites } from "./graph";
import { hiraganaToRomaji } from "./romaji";
import type { Catalog } from "./schema";

/**
 * Cross-reference and governance checks for the content catalog
 * (specification 6.3 step 7, 12.2). Returns human-readable issues; an
 * empty list means the catalog is consistent. The Zod schema has already
 * checked each entity's own shape.
 */
export function validateCatalog(catalog: Catalog): string[] {
  const issues: string[] = [];
  const add = (message: string) => issues.push(message);

  // ---- Unique IDs
  const all = [
    ...catalog.stages,
    ...catalog.modules,
    ...catalog.units,
    ...catalog.lessons,
    ...catalog.items,
    ...catalog.competencies,
    ...catalog.references,
  ];
  const seenIds = new Set<string>();
  for (const e of all) {
    if (seenIds.has(e.id)) add(`Duplicate ID: ${e.id}`);
    seenIds.add(e.id);
  }

  const competencyIds = new Set(catalog.competencies.map((c) => c.id));
  const referenceIds = new Set(catalog.references.map((r) => r.id));
  const stageIds = new Set(catalog.stages.map((s) => s.id));
  const moduleIds = new Set(catalog.modules.map((m) => m.id));
  const unitIds = new Set(catalog.units.map((u) => u.id));
  const lessonIds = new Set(catalog.lessons.map((l) => l.id));

  // ---- Prerequisite graph
  for (const c of catalog.competencies) {
    for (const pre of c.prerequisiteIds) {
      if (pre === c.id) add(`${c.id} lists itself as a prerequisite`);
      else if (!competencyIds.has(pre))
        add(`${c.id} has unknown prerequisite ${pre}`);
    }
  }
  const cycle = findCycle(catalog.competencies);
  if (cycle) add(`Prerequisite cycle: ${cycle.join(" -> ")}`);

  // ---- Hierarchy
  for (const m of catalog.modules)
    if (!stageIds.has(m.stageId)) add(`${m.id} has unknown stage ${m.stageId}`);
  for (const u of catalog.units)
    if (!moduleIds.has(u.moduleId))
      add(`${u.id} has unknown module ${u.moduleId}`);
  for (const l of catalog.lessons)
    if (!unitIds.has(l.unitId)) add(`${l.id} has unknown unit ${l.unitId}`);
  for (const i of catalog.items)
    if (!lessonIds.has(i.lessonId))
      add(`${i.id} has unknown lesson ${i.lessonId}`);

  function checkOrder(
    label: string,
    children: { id: string; order: number }[],
  ) {
    const orders = children.map((c) => c.order).sort((a, b) => a - b);
    const ok = orders.every((o, idx) => o === idx + 1);
    if (!ok) add(`${label}: order must be unique and run 1..n (got ${orders})`);
  }
  checkOrder("stages", catalog.stages);
  for (const s of catalog.stages)
    checkOrder(`modules in ${s.id}`, catalog.modules.filter((m) => m.stageId === s.id));
  for (const m of catalog.modules)
    checkOrder(`units in ${m.id}`, catalog.units.filter((u) => u.moduleId === m.id));
  for (const u of catalog.units)
    checkOrder(`lessons in ${u.id}`, catalog.lessons.filter((l) => l.unitId === u.id));
  for (const l of catalog.lessons)
    checkOrder(`items in ${l.id}`, catalog.items.filter((i) => i.lessonId === l.id));

  // ---- Competency links
  const taughtBy = new Map<string, number>();
  for (const l of catalog.lessons) {
    for (const id of l.competencyIds) {
      if (!competencyIds.has(id)) add(`${l.id} teaches unknown competency ${id}`);
      taughtBy.set(id, (taughtBy.get(id) ?? 0) + 1);
    }
    if (!catalog.items.some((i) => i.lessonId === l.id))
      add(`${l.id} has no learning items`);
  }
  for (const c of catalog.competencies)
    if (!taughtBy.has(c.id)) add(`${c.id} is not taught by any lesson`);

  const lessonById = new Map(catalog.lessons.map((l) => [l.id, l]));
  for (const i of catalog.items) {
    const lesson = lessonById.get(i.lessonId);
    for (const id of i.competencyIds) {
      if (!competencyIds.has(id)) add(`${i.id} has unknown competency ${id}`);
      else if (lesson && !lesson.competencyIds.includes(id))
        add(`${i.id} uses ${id}, which its lesson ${lesson.id} does not teach`);
    }
  }

  // ---- SSW consistency
  for (const c of catalog.competencies) {
    const isSsw = c.group.startsWith("ssw_");
    if (isSsw && !c.sswLevel) add(`${c.id} is an SSW competency without sswLevel`);
    if (!isSsw && c.sswLevel) add(`${c.id} has sswLevel but is not an SSW group`);
  }

  // ---- Language checks on items
  const kanaTaught = (lessonId: string): Set<string> => {
    const lesson = lessonById.get(lessonId);
    if (!lesson) return new Set();
    const allowed = new Set<string>(lesson.competencyIds);
    for (const id of lesson.competencyIds)
      for (const pre of transitivePrerequisites(id, catalog.competencies))
        allowed.add(pre);
    const chars = new Set<string>();
    for (const i of catalog.items)
      if (i.kind === "kana" && i.competencyIds.every((c) => allowed.has(c)))
        chars.add(i.text);
    return chars;
  };

  for (const i of catalog.items) {
    const expected = hiraganaToRomaji(i.reading);
    if (expected === null) {
      add(`${i.id}: reading "${i.reading}" uses kana the romaji checker does not know`);
    } else if (expected !== i.romaji.replace(/\s+/g, "")) {
      add(`${i.id}: romaji "${i.romaji}" does not match reading "${i.reading}" (expected ${expected})`);
    }

    if (i.alternateWriting) {
      const rubyReading = i.alternateWriting.ruby
        .map((s) => s.reading ?? s.base)
        .join("");
      if (rubyReading !== i.reading)
        add(`${i.id}: alternateWriting reads "${rubyReading}" but reading is "${i.reading}"`);
    }

    // Words may use only kana the learner has met (taught earlier or here).
    if (i.kind === "word") {
      const known = kanaTaught(i.lessonId);
      for (const ch of i.reading)
        if (!known.has(ch))
          add(`${i.id}: uses "${ch}", which is not taught by this lesson or its prerequisites`);
    }
  }

  // ---- References
  const contentIds = new Set(all.map((e) => e.id));
  for (const r of catalog.references)
    for (const target of r.supports)
      if (!contentIds.has(target))
        add(`${r.id} supports unknown content ${target}`);

  // ---- Status governance (specification 6.1)
  const governed = [
    ...catalog.stages,
    ...catalog.modules,
    ...catalog.units,
    ...catalog.lessons,
    ...catalog.items,
    ...catalog.competencies,
  ];
  for (const e of governed) {
    for (const ref of e.referenceIds)
      if (!referenceIds.has(ref)) add(`${e.id} cites unknown reference ${ref}`);
    if (e.status === "verified") {
      if (!e.reviewer) add(`${e.id} is verified but has no reviewer`);
      if (e.referenceIds.length === 0)
        add(`${e.id} is verified but cites no reference`);
    }
    if (e.status === "reviewed_practice" && !e.reviewer)
      add(`${e.id} is reviewed_practice but has no reviewer`);
    if (e.updatedOn < e.createdOn) add(`${e.id} was updated before it was created`);
  }

  return issues;
}
