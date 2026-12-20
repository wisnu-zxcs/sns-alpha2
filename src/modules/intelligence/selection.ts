import type { QuestionKind } from "@/modules/learning/questions";
import type { DifficultyLevel } from "./difficulty";
import type { WeaknessLevel } from "./weakness";

/**
 * Weakness-aware practice selection (specification 5.3): weights due
 * status, weakness, recency, coverage and repetition avoidance; adds a
 * little mixed retrieval; keeps exposure balanced. Deterministic: the same
 * inputs and day give the same session.
 */

export type SelectionCandidate = {
  questionId: string;
  itemId: string;
  kind: QuestionKind;
  competencyIds: string[];
  attempts: number;
  lastAnsweredAt: Date | null;
  recentlyWrong: boolean;
  dueForReview: boolean;
  itemIsKana: boolean;
};

export type SkillContext = {
  weakness: WeaknessLevel;
  weaknessText: string | null;
  difficulty: DifficultyLevel;
  strong: boolean;
};

export type PickReason = "due" | "weak" | "new" | "mixed" | "balance";

export type Pick = {
  questionId: string;
  reason: PickReason;
  why: string;
};

export const selectionConfig = {
  size: 10,
  maxKindShare: 0.6,
  mixedRetrievalSlots: 2,
  recentMinutes: 30,
  recentDayHours: 24,
  score: {
    due: 50,
    attention: 40,
    watch: 20,
    unseen: 15,
    recentlyWrong: 15,
    justAnswered: -40,
    answeredToday: -10,
    kindFit: 10,
    supportRepeat: 10,
  },
} as const;

/** Small stable string hash for tie-breaking without randomness. */
export function stableHash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const ORDER: Record<WeaknessLevel, number> = { none: 0, watch: 1, attention: 2 };

function worstContext(c: SelectionCandidate, ctx: ReadonlyMap<string, SkillContext>) {
  let worst: SkillContext | null = null;
  for (const id of c.competencyIds) {
    const s = ctx.get(id);
    if (s && (worst === null || ORDER[s.weakness] > ORDER[worst.weakness])) worst = s;
  }
  return worst;
}

function difficultyOf(c: SelectionCandidate, ctx: ReadonlyMap<string, SkillContext>): DifficultyLevel {
  const levels = c.competencyIds.map((id) => ctx.get(id)?.difficulty ?? "standard");
  if (levels.includes("support")) return "support";
  if (levels.length > 0 && levels.every((l) => l === "challenge")) return "challenge";
  return "standard";
}

function score(
  c: SelectionCandidate,
  ctx: ReadonlyMap<string, SkillContext>,
  now: Date,
): number {
  const s = selectionConfig.score;
  let total = 0;
  if (c.dueForReview) total += s.due;
  const w = worstContext(c, ctx);
  if (w?.weakness === "attention") total += s.attention;
  else if (w?.weakness === "watch") total += s.watch;
  if (c.attempts === 0) total += s.unseen;
  if (c.recentlyWrong) total += s.recentlyWrong;

  if (c.lastAnsweredAt) {
    const ageMin = (now.getTime() - c.lastAnsweredAt.getTime()) / 60000;
    if (ageMin < selectionConfig.recentMinutes) total += s.justAnswered;
    else if (ageMin < selectionConfig.recentDayHours * 60) total += s.answeredToday;
  }

  // Difficulty changes which questions are chosen, never how they are marked.
  const d = difficultyOf(c, ctx);
  if (c.itemIsKana) {
    if (d === "support") total += c.kind === "sound" ? s.kindFit : -s.kindFit / 2;
    if (d === "challenge") total += c.kind === "character" ? s.kindFit : 0;
  }
  if (d === "support" && c.attempts > 0) total += s.supportRepeat;
  return total;
}

function reasonFor(c: SelectionCandidate, ctx: ReadonlyMap<string, SkillContext>): Pick {
  const w = worstContext(c, ctx);
  if (c.dueForReview)
    return { questionId: c.questionId, reason: "due", why: "Due for review." };
  if (w && w.weakness !== "none")
    return {
      questionId: c.questionId,
      reason: "weak",
      why: w.weaknessText ? `Weak spot: ${w.weaknessText}` : "Weak spot in this skill.",
    };
  if (c.recentlyWrong)
    return { questionId: c.questionId, reason: "weak", why: "You missed this recently." };
  if (c.attempts === 0)
    return { questionId: c.questionId, reason: "new", why: "New to you, so it builds coverage." };
  return { questionId: c.questionId, reason: "balance", why: "Keeps your practice evenly spread." };
}

export function selectPractice(
  candidates: readonly SelectionCandidate[],
  ctx: ReadonlyMap<string, SkillContext>,
  now: Date,
  daySeed: string,
  size: number = selectionConfig.size,
): Pick[] {
  const cfg = selectionConfig;
  const ranked = candidates
    .map((c) => ({
      c,
      score: score(c, ctx, now),
      tie: stableHash(`${daySeed}|${c.questionId}`),
    }))
    .sort((a, b) => b.score - a.score || a.tie - b.tie);

  const picked: Pick[] = [];
  const usedItems = new Set<string>();
  const usedQuestions = new Set<string>();
  const kindCount = new Map<QuestionKind, number>();
  const kindCap = Math.max(1, Math.ceil(size * cfg.maxKindShare));
  const kindsAvailable = new Set(candidates.map((c) => c.kind)).size;

  const canTake = (c: SelectionCandidate) =>
    !usedQuestions.has(c.questionId) &&
    !usedItems.has(c.itemId) &&
    (kindsAvailable < 2 || (kindCount.get(c.kind) ?? 0) < kindCap);
  const take = (c: SelectionCandidate, pick: Pick) => {
    picked.push(pick);
    usedItems.add(c.itemId);
    usedQuestions.add(c.questionId);
    kindCount.set(c.kind, (kindCount.get(c.kind) ?? 0) + 1);
  };

  // 1. Mixed retrieval: a little from skills that are going well, least
  // recently seen first, so strengths stay in use. Never crowds out weak spots
  // because it is capped and only fills when enough other candidates exist.
  const strong = ranked
    .filter(({ c }) => c.competencyIds.some((id) => ctx.get(id)?.strong) && !c.dueForReview)
    .sort(
      (a, b) =>
        (a.c.lastAnsweredAt?.getTime() ?? 0) - (b.c.lastAnsweredAt?.getTime() ?? 0) ||
        a.tie - b.tie,
    );
  const reserveMixed = candidates.length > size ? cfg.mixedRetrievalSlots : 0;
  for (const { c } of strong) {
    if (picked.length >= reserveMixed) break;
    if (!canTake(c)) continue;
    take(c, {
      questionId: c.questionId,
      reason: "mixed",
      why: "Mixed retrieval: a skill you are strong in, kept fresh.",
    });
  }

  // 2. Everything else by score.
  for (const { c } of ranked) {
    if (picked.length >= size) break;
    if (!canTake(c)) continue;
    take(c, reasonFor(c, ctx));
  }

  // 3. If the kind cap left slots empty, relax it rather than under-fill.
  for (const { c } of ranked) {
    if (picked.length >= size) break;
    if (usedQuestions.has(c.questionId) || usedItems.has(c.itemId)) continue;
    take(c, reasonFor(c, ctx));
  }

  // Weak spots and due items first; mixed retrieval last.
  const rank = (p: Pick) =>
    p.reason === "due" ? 0 : p.reason === "weak" ? 1 : p.reason === "new" ? 2 : p.reason === "balance" ? 3 : 4;
  return picked
    .map((p, i) => ({ p, i }))
    .sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i)
    .map(({ p }) => p);
}
