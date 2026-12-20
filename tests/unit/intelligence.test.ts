import { describe, expect, it } from "vitest";
import { catalog } from "@/content/curriculum";
import { computeActivity, computeCoverage } from "@/modules/intelligence/activity";
import { decideDifficulty } from "@/modules/intelligence/difficulty";
import { classifyQuestionErrors } from "@/modules/intelligence/errors";
import { computeCompetencyState, type EvidenceEvent } from "@/modules/intelligence/mastery";
import { recommend } from "@/modules/intelligence/recommend";
import type { ResponseRecord } from "@/modules/intelligence/records";
import {
  selectPractice,
  stableHash,
  type SelectionCandidate,
  type SkillContext,
} from "@/modules/intelligence/selection";
import { computeWeakness, type Weakness } from "@/modules/intelligence/weakness";

const H = 3600 * 1000;
const t0 = new Date("2026-12-01T00:00:00Z").getTime();
const at = (h: number) => new Date(t0 + h * H);

function rec(i: number, ok: boolean, hours: number, pick = "x", q = "a#sound"): ResponseRecord {
  return {
    questionId: q, itemId: q.split("#")[0], selectedItemId: ok ? q.split("#")[0] : pick,
    lessonId: "l", kind: "sound", isCorrect: ok, at: at(hours), source: "practice",
  };
}
const ev = (ok: boolean, h: number): EvidenceEvent => ({ isCorrect: ok, at: at(h), source: "practice" });

describe("error taxonomy", () => {
  it("returns nothing when the latest attempts are correct", () => {
    expect(classifyQuestionErrors([rec(0, false, 0), rec(1, true, 1), rec(2, true, 2), rec(3, true, 3)])).toBeNull();
  });
  it("labels a single early miss as unknown, not a diagnosis", () => {
    const e = classifyQuestionErrors([rec(0, false, 0)])!;
    expect(e.type).toBe("unknown");
    expect(e.certainty).toBe("uncertain");
  });
  it("detects repeated confusion with the same wrong answer", () => {
    const e = classifyQuestionErrors([rec(0, false, 0, "b"), rec(1, false, 1, "b")])!;
    expect(e.type).toBe("misinterpretation");
    expect(e.confusedWith).toBe("b");
  });
  it("detects a memory lapse after a gap", () => {
    const e = classifyQuestionErrors([rec(0, true, 0), rec(1, false, 30, "z")])!;
    expect(e.type).toBe("memory_lapse");
  });
  it("detects a knowledge gap with different wrong answers and no success", () => {
    const e = classifyQuestionErrors([rec(0, false, 0, "b"), rec(1, false, 1, "c")])!;
    expect(e.type).toBe("knowledge_gap");
  });
  it("marks a lone slip after many correct as possibly careless and uncertain", () => {
    const e = classifyQuestionErrors([rec(0, true, 0), rec(1, true, 0.1), rec(2, true, 0.2), rec(3, false, 0.3)])!;
    expect(e.type).toBe("careless");
    expect(e.certainty).toBe("uncertain");
  });
});

describe("weakness", () => {
  const stateOf = (events: EvidenceEvent[]) => computeCompetencyState(events);
  it("does not overreact to one mistake", () => {
    const recs = [rec(0, true, 0), rec(1, true, 1), rec(2, true, 2), rec(3, false, 3), rec(4, true, 4)];
    const w = computeWeakness(recs, stateOf(recs.map((r) => ev(r.isCorrect, 0))), 0);
    expect(w.level).toBe("none");
  });
  it("flags low accuracy as watch with a stated reason", () => {
    const recs = [rec(0, false, 0, "b", "a#sound"), rec(1, true, 1, "x", "b#sound"), rec(2, false, 2, "c", "c#sound"), rec(3, false, 3, "d", "d#sound")];
    const w = computeWeakness(recs, stateOf(recs.map((r) => ev(r.isCorrect, 0))), 0);
    expect(w.level).toBe("watch");
    expect(w.signals[0].text).toMatch(/accuracy/i);
  });
  it("raises attention only when signals agree", () => {
    const recs = [
      ...Array.from({ length: 5 }, (_, i) => rec(i, true, i, "x", `q${i}#sound`)),
      ...Array.from({ length: 5 }, (_, i) => rec(i, false, 10 + i, "y", "same#sound")),
    ];
    const w = computeWeakness(recs, stateOf(recs.map((r) => ev(r.isCorrect, 0))), 0);
    expect(w.level).toBe("attention");
  });
  it("does not treat due reviews alone as a weakness", () => {
    const recs = [rec(0, true, 0), rec(1, true, 1)];
    const w = computeWeakness(recs, stateOf(recs.map((r) => ev(r.isCorrect, 0))), 5);
    expect(w.level).toBe("none");
    expect(w.signals.map((s) => s.id)).toContain("overdue_reviews");
  });
});

describe("difficulty", () => {
  it("stays standard with no evidence", () => {
    expect(decideDifficulty(computeCompetencyState([])).level).toBe("standard");
  });
  it("does not change after one wrong answer", () => {
    expect(decideDifficulty(computeCompetencyState([ev(false, 0)])).level).toBe("standard");
  });
  it("gives support after repeated failures", () => {
    const d = decideDifficulty(computeCompetencyState([ev(false, 0), ev(false, 1), ev(true, 2), ev(false, 3)]));
    expect(d.level).toBe("support");
    expect(d.reason).toMatch(/accuracy/i);
  });
  it("only challenges with enough evidence and proficiency", () => {
    const few = computeCompetencyState(Array.from({ length: 4 }, (_, i) => ev(true, i)));
    expect(decideDifficulty(few).level).toBe("standard");
    const many = computeCompetencyState(Array.from({ length: 12 }, (_, i) => ev(true, i)));
    expect(decideDifficulty(many).level).toBe("challenge");
  });
});

function cand(n: number, over: Partial<SelectionCandidate> = {}): SelectionCandidate {
  return {
    questionId: `i${n}#${n % 2 ? "sound" : "character"}`, itemId: `i${n}`,
    kind: n % 2 ? "sound" : "character", competencyIds: ["c1"],
    attempts: 0, lastAnsweredAt: null, recentlyWrong: false, dueForReview: false, itemIsKana: true, ...over,
  };
}
const calm: SkillContext = { weakness: "none", weaknessText: null, difficulty: "standard", strong: false };

describe("selection", () => {
  const now = at(100);
  it("is deterministic for the same day", () => {
    const cs = Array.from({ length: 20 }, (_, i) => cand(i));
    const a = selectPractice(cs, new Map([["c1", calm]]), now, "d1");
    const b = selectPractice(cs, new Map([["c1", calm]]), now, "d1");
    expect(a).toEqual(b);
  });
  it("never repeats an item or question and respects size", () => {
    const cs = Array.from({ length: 30 }, (_, i) => cand(i % 15, { questionId: `i${i % 15}#${i < 15 ? "sound" : "character"}`, kind: i < 15 ? "sound" : "character" }));
    const out = selectPractice(cs, new Map([["c1", calm]]), now, "d");
    expect(out.length).toBe(10);
    expect(new Set(out.map((p) => p.questionId)).size).toBe(out.length);
  });
  it("puts weak and due questions ahead of the rest, with reasons", () => {
    const cs = [
      ...Array.from({ length: 14 }, (_, i) => cand(i, { attempts: 3, lastAnsweredAt: at(1) })),
      cand(50, { dueForReview: true, attempts: 2, lastAnsweredAt: at(1) }),
      cand(51, { recentlyWrong: true, attempts: 2, lastAnsweredAt: at(1) }),
    ];
    const out = selectPractice(cs, new Map([["c1", calm]]), now, "d");
    expect(out[0].reason).toBe("due");
    expect(out.map((p) => p.questionId)).toContain("i51#sound");
    expect(out.every((p) => p.why.length > 0)).toBe(true);
  });
  it("keeps exposure balanced across question kinds", () => {
    const cs = Array.from({ length: 24 }, (_, i) => cand(i, { kind: i < 20 ? "sound" : "character", questionId: `i${i}#${i < 20 ? "sound" : "character"}` }));
    const out = selectPractice(cs, new Map([["c1", calm]]), now, "d");
    const sound = out.filter((p) => p.questionId.endsWith("#sound")).length;
    expect(sound).toBeLessThanOrEqual(6);
  });
  it("includes mixed retrieval from strong skills when enough candidates exist", () => {
    const ctx = new Map<string, SkillContext>([
      ["c1", { ...calm, weakness: "attention", weaknessText: "x" }],
      ["c2", { ...calm, strong: true }],
    ]);
    const cs = [
      ...Array.from({ length: 12 }, (_, i) => cand(i, { attempts: 1, lastAnsweredAt: at(1) })),
      ...Array.from({ length: 4 }, (_, i) => cand(100 + i, { competencyIds: ["c2"], attempts: 5, lastAnsweredAt: at(2) })),
    ];
    const out = selectPractice(cs, ctx, now, "d");
    expect(out.filter((p) => p.reason === "mixed").length).toBeGreaterThanOrEqual(1);
  });
  it("prefers sound questions for a struggling skill", () => {
    const ctx = new Map<string, SkillContext>([["c1", { ...calm, difficulty: "support" }]]);
    const cs = Array.from({ length: 12 }, (_, i) => cand(i));
    const out = selectPractice(cs, ctx, now, "d", 4);
    expect(out.filter((p) => p.questionId.endsWith("#sound")).length).toBeGreaterThanOrEqual(3);
  });
  it("hash is stable", () => {
    expect(stableHash("a")).toBe(stableHash("a"));
  });
});

describe("recommendations", () => {
  const empty = new Map(catalog.competencies.map((c) => [c.id, computeCompetencyState([])]));
  const noWeak = new Map<string, Weakness>(catalog.competencies.map((c) => [c.id, { level: "none", signals: [] }]));
  it("starts a new learner on the first lesson with a reason", () => {
    const r = recommend({ catalog, states: empty, weaknesses: noWeak, lessonStatuses: new Map(), dueReviews: 0, totalAnswers: 0 });
    expect(r[0].id).toMatch(/^next-/);
    expect(r[0].reason).toMatch(/no evidence/i);
  });
  it("puts due reviews first", () => {
    const r = recommend({ catalog, states: empty, weaknesses: noWeak, lessonStatuses: new Map(), dueReviews: 3, totalAnswers: 5 });
    expect(r[0].id).toBe("due-reviews");
  });
  it("always gives a reason and a real link", () => {
    const first = catalog.competencies[0].id;
    const weak = new Map<string, Weakness>(noWeak);
    weak.set(first, { level: "attention", signals: [{ id: "low_accuracy", text: "Recent accuracy is 40%." }] });
    const r = recommend({ catalog, states: empty, weaknesses: weak, lessonStatuses: new Map([[catalog.lessons[0].id, "in_progress"]]), dueReviews: 1, totalAnswers: 9 });
    expect(r.length).toBeGreaterThan(2);
    for (const x of r) {
      expect(x.reason.length).toBeGreaterThan(10);
      expect(x.href.startsWith("/")).toBe(true);
    }
  });
});

describe("activity and coverage", () => {
  it("counts active days in the last week", () => {
    const now = at(24 * 10);
    const recs = [rec(0, true, 24 * 10 - 2), rec(1, true, 24 * 10 - 3), rec(2, true, 24 * 10 - 50)];
    const a = computeActivity(recs, now);
    expect(a.days).toHaveLength(7);
    expect(a.activeDays).toBeGreaterThanOrEqual(2);
    expect(a.totalAnswers).toBe(3);
  });
  it("says so when there is no activity", () => {
    expect(computeActivity([], at(0)).summary).toMatch(/no answers/i);
  });
  it("reports coverage honestly", () => {
    const states = new Map([["a", computeCompetencyState([])], ["b", computeCompetencyState([ev(true, 0)])]]);
    const c = computeCoverage(states);
    expect(c.withEvidence).toBe(1);
    expect(c.withReliableEvidence).toBe(0);
  });
});
