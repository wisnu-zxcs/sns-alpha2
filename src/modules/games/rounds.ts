import { randomUUID } from "node:crypto";
import type { Catalog, LearningItem } from "@/modules/curriculum/schema";
import { questionId, type QuestionKind } from "@/modules/learning/questions";
import { stableHash } from "@/modules/intelligence/selection";
import { seal, unseal } from "./seal";

/**
 * Kotoba Quest (match) and Nihongo Detective (spot the mistake).
 * Deterministic and rule-based: no AI. Rounds are built from content the
 * learner has met, and their answers stay sealed on the server side.
 */

export const GAME_ROUND_SIZE = 4;
export const DETECTIVE_CLAIMS = 6;

function kindFor(item: LearningItem, seed: string): QuestionKind {
  if (item.kind !== "kana") return "meaning";
  return stableHash(`${seed}|k|${item.id}`) % 2 === 0 ? "sound" : "character";
}

/** What the game shows as the clue, and as the answer, for an item. */
function clueText(item: LearningItem, kind: QuestionKind) {
  if (kind === "sound") return { text: item.text, japanese: true };
  if (kind === "character") return { text: item.romaji, japanese: false };
  return { text: item.text, japanese: true };
}
function answerText(item: LearningItem, kind: QuestionKind) {
  if (kind === "sound") return { text: item.romaji, japanese: false };
  if (kind === "character") return { text: item.text, japanese: true };
  return { text: item.meaning, japanese: false };
}

const ordered = (items: readonly LearningItem[], seed: string) =>
  [...items].sort(
    (a, b) => stableHash(`${seed}|${a.id}`) - stableHash(`${seed}|${b.id}`) || a.id.localeCompare(b.id),
  );

// ---- Kotoba Quest ----------------------------------------------------------

export type MatchClue = { token: string; text: string; japanese: boolean };
export type MatchTile = { token: string; text: string; japanese: boolean };
export type MatchRound = { clues: MatchClue[]; tiles: MatchTile[] };

type ClueSeal = { q: string };
type TileSeal = { i: string };

export function buildMatchRound(
  pool: readonly LearningItem[],
  seed: string,
  secret: string,
): MatchRound | null {
  const chosen: { item: LearningItem; kind: QuestionKind }[] = [];
  const clues = new Set<string>();
  const answers = new Set<string>();
  for (const item of ordered(pool, seed)) {
    if (chosen.length >= GAME_ROUND_SIZE) break;
    const kind = kindFor(item, seed);
    const c = clueText(item, kind).text;
    const a = answerText(item, kind).text;
    // Unambiguous: no two clues or answers may look the same.
    if (clues.has(c) || answers.has(a) || c === a) continue;
    clues.add(c);
    answers.add(a);
    chosen.push({ item, kind });
  }
  if (chosen.length < GAME_ROUND_SIZE) return null;

  return {
    clues: chosen.map(({ item, kind }) => ({
      token: seal({ q: questionId(item.id, kind) } satisfies ClueSeal, secret),
      ...clueText(item, kind),
    })),
    tiles: ordered(
      chosen.map((c) => c.item),
      `${seed}|tiles`,
    ).map((item) => {
      const c = chosen.find((x) => x.item.id === item.id)!;
      return {
        token: seal({ i: item.id } satisfies TileSeal, secret),
        ...answerText(item, c.kind),
      };
    }),
  };
}

export type PairVerdict =
  | { ok: false }
  | {
      ok: true;
      correct: boolean;
      questionId: string;
      itemId: string;
      selectedItemId: string;
      kind: QuestionKind;
      lessonId: string;
      explanation: string;
      /** The tile that was correct for this clue, as an opaque token. */
      correctTileToken: string;
    };

export function judgePair(
  catalog: Catalog,
  clueToken: string,
  tileToken: string,
  secret: string,
): PairVerdict {
  const c = unseal<ClueSeal>(clueToken, secret);
  const t = unseal<TileSeal>(tileToken, secret);
  if (!c?.q || !t?.i) return { ok: false };
  const [itemId, kind] = c.q.split("#") as [string, QuestionKind];
  const item = catalog.items.find((i) => i.id === itemId);
  const picked = catalog.items.find((i) => i.id === t.i);
  if (!item || !picked) return { ok: false };
  const a = answerText(item, kind);
  return {
    ok: true,
    correct: picked.id === item.id,
    questionId: c.q,
    itemId: item.id,
    selectedItemId: picked.id,
    kind,
    lessonId: item.lessonId,
    explanation: `${clueText(item, kind).text} goes with "${a.text}".`,
    correctTileToken: seal({ i: item.id } satisfies TileSeal, secret),
  };
}

// ---- Nihongo Detective -----------------------------------------------------

export type Claim = {
  token: string;
  clue: string;
  clueJapanese: boolean;
  shown: string;
  shownJapanese: boolean;
};

type ClaimSeal = { q: string; j: string };

/** Claims are right about half the time; which ones is fixed by the seed. */
export function buildClaims(
  pool: readonly LearningItem[],
  seed: string,
  secret: string,
  count = DETECTIVE_CLAIMS,
): Claim[] {
  const claims: Claim[] = [];
  const items = ordered(pool, seed);
  for (const item of items) {
    if (claims.length >= count) break;
    const kind = kindFor(item, seed);
    const clue = clueText(item, kind);
    const own = answerText(item, kind);
    const wantRight = stableHash(`${seed}|r|${item.id}`) % 2 === 0;
    let shownItem = item;
    if (!wantRight) {
      const decoy = ordered(
        pool.filter((o) => o.id !== item.id && o.kind === item.kind),
        `${seed}|decoy|${item.id}`,
      ).find((o) => answerText(o, kind).text !== own.text);
      if (!decoy) continue; // cannot make a clear mistake, skip rather than mislead
      shownItem = decoy;
    }
    const shown = answerText(shownItem, kind);
    claims.push({
      token: seal({ q: questionId(item.id, kind), j: shownItem.id } satisfies ClaimSeal, secret),
      clue: clue.text,
      clueJapanese: clue.japanese,
      shown: shown.text,
      shownJapanese: shown.japanese,
    });
  }
  return claims;
}

export type ClaimVerdict =
  | { ok: false }
  | {
      ok: true;
      correct: boolean;
      claimWasRight: boolean;
      questionId: string;
      itemId: string;
      selectedItemId: string;
      kind: QuestionKind;
      lessonId: string;
      explanation: string;
    };

export function judgeClaim(
  catalog: Catalog,
  token: string,
  says: "right" | "mistake",
  secret: string,
): ClaimVerdict {
  const c = unseal<ClaimSeal>(token, secret);
  if (!c?.q || !c?.j) return { ok: false };
  const [itemId, kind] = c.q.split("#") as [string, QuestionKind];
  const item = catalog.items.find((i) => i.id === itemId);
  const shownItem = catalog.items.find((i) => i.id === c.j);
  if (!item || !shownItem) return { ok: false };
  const claimWasRight = shownItem.id === item.id;
  const correct = (says === "right") === claimWasRight;
  const own = answerText(item, kind).text;
  return {
    ok: true,
    correct,
    claimWasRight,
    questionId: c.q,
    itemId: item.id,
    selectedItemId: shownItem.id,
    kind,
    lessonId: item.lessonId,
    explanation: claimWasRight
      ? `The claim was correct: ${clueText(item, kind).text} goes with "${own}".`
      : `That was a mistake: ${clueText(item, kind).text} actually goes with "${own}", not "${answerText(shownItem, kind).text}".`,
  };
}

export const newSeed = () => randomUUID().slice(0, 8);
