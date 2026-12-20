import { describe, expect, it } from "vitest";
import { catalog } from "@/content/curriculum";
import { buildClaims, buildMatchRound, judgeClaim, judgePair } from "@/modules/games/rounds";
import { buildPool, MIN_POOL } from "@/modules/games/pool";
import { seal, unseal } from "@/modules/games/seal";
import { computeCompetencyState, masteryConfig, type EvidenceEvent } from "@/modules/intelligence/mastery";

const S = "test-secret-test-secret-test-secret";
const H = 3600 * 1000;
const t0 = Date.UTC(2026, 11, 1);
const ev = (ok: boolean, h: number, source: EvidenceEvent["source"]): EvidenceEvent => ({ isCorrect: ok, at: new Date(t0 + h * H), source });
const allLessons = new Set(catalog.lessons.map((l) => l.id));
const ctx = { startedLessonIds: allLessons, attemptsByItem: new Map<string, number>(), metCompetencyIds: new Set<string>() };

describe("seal", () => {
  it("round-trips and rejects tampering or other secrets", () => {
    const t = seal({ a: 1 }, S);
    expect(unseal(t, S)).toEqual({ a: 1 });
    expect(unseal(t, "other-secret-other-secret-other-xx")).toBeNull();
    expect(unseal(t.slice(0, -2) + "AA", S)).toBeNull();
    expect(unseal("garbage", S)).toBeNull();
  });
  it("does not reveal the plaintext", () => {
    expect(seal({ i: "item.hiragana-a" }, S)).not.toContain("hiragana");
  });
});

describe("pool bands", () => {
  it("familiar needs started lessons; nothing started means empty", () => {
    expect(buildPool(catalog, "familiar", { ...ctx, startedLessonIds: new Set() })).toHaveLength(0);
    expect(buildPool(catalog, "familiar", ctx).length).toBe(catalog.items.length);
  });
  it("challenge needs repeated attempts, mastery needs met skills", () => {
    expect(buildPool(catalog, "challenge", ctx)).toHaveLength(0);
    const attempts = new Map(catalog.items.slice(0, 5).map((i) => [i.id, 2] as const));
    expect(buildPool(catalog, "challenge", { ...ctx, attemptsByItem: attempts })).toHaveLength(5);
    expect(buildPool(catalog, "mastery", ctx)).toHaveLength(0);
    const met = new Set(catalog.competencies.map((c) => c.id));
    expect(buildPool(catalog, "mastery", { ...ctx, metCompetencyIds: met }).length).toBe(catalog.items.length);
  });
  it("restricts to a lesson when asked", () => {
    const l = catalog.lessons[0].id;
    expect(buildPool(catalog, "familiar", { ...ctx, lessonId: l }).every((i) => i.lessonId === l)).toBe(true);
  });
});

describe("Kotoba Quest", () => {
  const pool = catalog.items.filter((i) => i.kind === "kana");
  it("is deterministic per seed, with four clues and four tiles", () => {
    const a = buildMatchRound(pool, "abc1", S)!;
    const b = buildMatchRound(pool, "abc1", S)!;
    expect(a.clues.map((c) => c.text)).toEqual(b.clues.map((c) => c.text));
    expect(a.clues).toHaveLength(4);
    expect(a.tiles).toHaveLength(4);
    expect(new Set(a.tiles.map((t) => t.text)).size).toBe(4);
  });
  it("never exposes item ids in what the browser receives", () => {
    const r = JSON.stringify(buildMatchRound(pool, "abc1", S));
    expect(r).not.toContain("item.");
  });
  it("judges a pair on the server: only the true tile is correct", () => {
    const r = buildMatchRound(pool, "zz99", S)!;
    const clue = r.clues[0];
    const results = r.tiles.map((t) => judgePair(catalog, clue.token, t.token, S));
    expect(results.every((x) => x.ok)).toBe(true);
    expect(results.filter((x) => x.ok && x.correct)).toHaveLength(1);
  });
  it("rejects forged tokens", () => {
    const r = buildMatchRound(pool, "zz99", S)!;
    expect(judgePair(catalog, "forged", r.tiles[0].token, S).ok).toBe(false);
  });
  it("returns null when there are too few distinct items", () => {
    expect(buildMatchRound(pool.slice(0, MIN_POOL - 1), "s", S)).toBeNull();
  });
});

describe("Nihongo Detective", () => {
  const pool = catalog.items.filter((i) => i.kind === "kana");
  it("mixes right claims and mistakes, deterministically", () => {
    const claims = buildClaims(pool, "d1", S);
    expect(claims.length).toBeGreaterThan(0);
    expect(claims.map((c) => c.shown)).toEqual(buildClaims(pool, "d1", S).map((c) => c.shown));
  });
  it("marks a claim correct only when the verdict matches the truth", () => {
    const claims = buildClaims(pool, "d2", S);
    for (const c of claims) {
      const a = judgeClaim(catalog, c.token, "right", S);
      const b = judgeClaim(catalog, c.token, "mistake", S);
      if (!a.ok || !b.ok) throw new Error("invalid");
      expect(a.correct).not.toBe(b.correct);
      expect(a.correct).toBe(a.claimWasRight);
      expect(a.explanation.length).toBeGreaterThan(10);
    }
  });
  it("rejects forged tokens", () => {
    expect(judgeClaim(catalog, "nope", "right", S).ok).toBe(false);
  });
});

describe("capped game evidence", () => {
  const practice = (n: number) => Array.from({ length: n }, (_, i) => ev(true, i, "practice"));
  const games = (n: number) => Array.from({ length: n }, (_, i) => ev(true, 100 + i, "game"));
  it("counts no game answers when there is no structured evidence", () => {
    const s = computeCompetencyState(games(30));
    expect(s.status).toBe("no_evidence");
    expect(s.gameAnswers).toBe(30);
    expect(s.gameCounted).toBe(0);
  });
  it("cannot manufacture mastery or proficiency by grinding", () => {
    const s = computeCompetencyState([...practice(2), ...games(200)]);
    expect(s.status).toBe("practising");
    expect(s.gameCounted).toBeLessThanOrEqual(Math.floor(2 * masteryConfig.game.maxShare));
  });
  it("never reaches mastered without a spaced review answer", () => {
    const s = computeCompetencyState([...practice(40), ...games(200)]);
    expect(s.status).not.toBe("mastered");
  });
  it("states the cap in plain words", () => {
    const s = computeCompetencyState([...practice(8), ...games(50)]);
    expect(s.explanation).toMatch(/only \d+ count/);
  });
  it("does not change retention", () => {
    const a = computeCompetencyState(practice(8));
    const b = computeCompetencyState([...practice(8), ...games(5).map((g) => ({ ...g, isCorrect: false }))]);
    expect(b.retention).toBe(a.retention);
  });
});
