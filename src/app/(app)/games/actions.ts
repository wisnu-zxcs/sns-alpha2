"use server";

import { z } from "zod";
import { catalog } from "@/content/curriculum";
import { requireOwner } from "@/lib/auth/owner";
import { sealSecret } from "@/lib/env";
import { judgeClaim, judgePair } from "@/modules/games/rounds";
import { recordAnswer } from "@/modules/learning/service";

const pairInput = z.object({ clue: z.string().min(1).max(400), tile: z.string().min(1).max(400) });
const claimInput = z.object({
  token: z.string().min(1).max(400),
  says: z.enum(["right", "mistake"]),
});

export type GameResult =
  | { ok: true; correct: boolean; explanation: string; correctTileToken?: string }
  | { ok: false; message: string };

const invalid: GameResult = { ok: false, message: "That move was not valid." };

export async function submitPairAction(input: unknown): Promise<GameResult> {
  const owner = await requireOwner();
  const p = pairInput.safeParse(input);
  if (!p.success) return invalid;
  const v = judgePair(catalog, p.data.clue, p.data.tile, sealSecret());
  if (!v.ok) return invalid;
  try {
    await recordAnswer(
      owner.id, v.questionId, v.selectedItemId,
      {
        ok: true, correct: v.correct, correctOptionId: v.itemId,
        explanation: v.explanation, lessonId: v.lessonId, itemId: v.itemId, kind: v.kind,
      },
      "game",
    );
  } catch {
    return { ok: false, message: "Your answer could not be saved. Try again." };
  }
  return {
    ok: true, correct: v.correct, explanation: v.explanation,
    correctTileToken: v.correct ? v.correctTileToken : undefined,
  };
}

export async function submitClaimAction(input: unknown): Promise<GameResult> {
  const owner = await requireOwner();
  const p = claimInput.safeParse(input);
  if (!p.success) return invalid;
  const v = judgeClaim(catalog, p.data.token, p.data.says, sealSecret());
  if (!v.ok) return invalid;
  try {
    await recordAnswer(
      owner.id, v.questionId, v.selectedItemId,
      {
        ok: true, correct: v.correct, correctOptionId: v.itemId,
        explanation: v.explanation, lessonId: v.lessonId, itemId: v.itemId, kind: v.kind,
      },
      "game",
    );
  } catch {
    return { ok: false, message: "Your answer could not be saved. Try again." };
  }
  return { ok: true, correct: v.correct, explanation: v.explanation };
}
