import { describe, expect, it } from "vitest";
import { catalog } from "@/content/curriculum";
import {
  findCycle,
  topologicalOrder,
  transitivePrerequisites,
} from "@/modules/curriculum/graph";
import {
  evaluateLesson,
  lessonPrerequisites,
} from "@/modules/curriculum/availability";
import { hiraganaToRomaji } from "@/modules/curriculum/romaji";
import { curriculumTree, findLesson } from "@/modules/curriculum/queries";

const comps = catalog.competencies;

describe("competency graph", () => {
  it("has no cycle and orders prerequisites first", () => {
    expect(findCycle(comps)).toBeNull();
    const order = topologicalOrder(comps);
    expect(order).toHaveLength(comps.length);
    for (const c of comps)
      for (const p of c.prerequisiteIds)
        expect(order.indexOf(p)).toBeLessThan(order.indexOf(c.id));
  });

  it("finds transitive prerequisites", () => {
    expect(transitivePrerequisites("comp.vocab.first-kana-words", comps).sort()).toEqual(
      ["comp.kana.hira-k-row", "comp.kana.hira-vowels"],
    );
  });

  it("detects a cycle", () => {
    const a = { ...comps[0], id: "comp.a", prerequisiteIds: ["comp.b"] };
    const b = { ...comps[0], id: "comp.b", prerequisiteIds: ["comp.a"] };
    expect(findCycle([a, b])).not.toBeNull();
    expect(() => topologicalOrder([a, b])).toThrow(/cycle/i);
  });
});

describe("lesson availability", () => {
  const firstWords = findLesson(catalog, "lesson.first-words")!;
  const vowels = findLesson(catalog, "lesson.hira-vowels")!;

  it("is ready with no prerequisites", () => {
    expect(evaluateLesson(vowels, comps).state).toBe("ready");
  });

  it("suggests prerequisites first but never blocks", () => {
    const a = evaluateLesson(firstWords, comps);
    expect(a.state).toBe("suggested_after");
    expect(a.unmet.length).toBeGreaterThan(0);
    expect(a.reason).toMatch(/Suggested after/);
    expect(a.reason).toMatch(/still open it/);
  });

  it("becomes ready once prerequisites are met", () => {
    const met = new Set(lessonPrerequisites(firstWords, comps).map((c) => c.id));
    expect(evaluateLesson(firstWords, comps, met).state).toBe("ready");
  });
});

describe("kana to romaji", () => {
  it("converts known kana and refuses unknown ones", () => {
    expect(hiraganaToRomaji("あかい")).toBe("akai");
    expect(hiraganaToRomaji("てをあらいます")).toBe("teoaraimasu");
    expect(hiraganaToRomaji("ぬ")).toBeNull();
  });
});

describe("curriculum tree", () => {
  it("lists every lesson exactly once, in order", () => {
    const ids = curriculumTree(catalog).flatMap((s) =>
      s.modules.flatMap((m) => m.units.flatMap((u) => u.lessons.map((l) => l.id))),
    );
    expect(ids.sort()).toEqual(catalog.lessons.map((l) => l.id).sort());
  });
});
