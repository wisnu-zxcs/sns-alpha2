import { describe, expect, it } from "vitest";
import { catalog } from "@/content/curriculum";
import { evaluateAnswer } from "@/modules/learning/evaluate";
import {
  buildLessonQuestions,
  findQuestion,
  parseQuestionId,
  toPublicQuestion,
} from "@/modules/learning/questions";

const all = catalog.lessons.flatMap((l) => buildLessonQuestions(catalog, l.id));

describe("generated questions", () => {
  it("creates practice for every lesson", () => {
    for (const l of catalog.lessons)
      expect(buildLessonQuestions(catalog, l.id).length).toBeGreaterThan(0);
  });

  it("has unique IDs, one correct option, and distinct option texts", () => {
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    for (const q of all) {
      expect(q.options.length).toBeGreaterThanOrEqual(2);
      expect(q.options.length).toBeLessThanOrEqual(4);
      expect(q.options.filter((o) => o.id === q.correctOptionId)).toHaveLength(1);
      expect(new Set(q.options.map((o) => o.text)).size).toBe(q.options.length);
    }
  });

  it("is deterministic", () => {
    const again = catalog.lessons.flatMap((l) => buildLessonQuestions(catalog, l.id));
    expect(again).toEqual(all);
  });

  it("never uses kana the learner has not met as a kana option", () => {
    const vowels = buildLessonQuestions(catalog, "lesson.hira-vowels");
    const kRowIds = new Set(
      catalog.items.filter((i) => i.lessonId === "lesson.hira-k-row").map((i) => i.id),
    );
    for (const q of vowels.filter((x) => x.kind !== "meaning"))
      for (const o of q.options) expect(kRowIds.has(o.id)).toBe(false);
  });

  it("does not leak the answer to the browser", () => {
    const pub = JSON.stringify(toPublicQuestion(all[0]));
    expect(pub).not.toContain("correctOptionId");
    expect(pub).not.toContain("explanation");
  });

  it("round-trips question IDs", () => {
    for (const q of all) {
      expect(parseQuestionId(q.id)).toEqual({ itemId: q.itemId, kind: q.kind });
      expect(findQuestion(catalog, q.id)?.id).toBe(q.id);
    }
    expect(parseQuestionId("item.kana.a#nope")).toBeNull();
    expect(parseQuestionId("item.kana.a")).toBeNull();
  });
});

describe("answer evaluation", () => {
  const q = all[0];
  const wrong = q.options.find((o) => o.id !== q.correctOptionId)!;

  it("accepts the right option and rejects a wrong one", () => {
    const right = evaluateAnswer(catalog, q.id, q.correctOptionId);
    expect(right.ok && right.correct).toBe(true);
    const bad = evaluateAnswer(catalog, q.id, wrong.id);
    expect(bad.ok && bad.correct).toBe(false);
    if (bad.ok) expect(bad.explanation.length).toBeGreaterThan(0);
  });

  it("refuses unknown questions and options outside the question", () => {
    expect(evaluateAnswer(catalog, "item.nope#sound", wrong.id)).toEqual({
      ok: false,
      reason: "unknown_question",
    });
    expect(evaluateAnswer(catalog, q.id, "item.word.ai")).toEqual({
      ok: false,
      reason: "invalid_option",
    });
  });
});
