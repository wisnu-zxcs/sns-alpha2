"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { catalog } from "@/content/curriculum";
import { requireOwner } from "@/lib/auth/owner";
import { evaluateAnswer } from "@/modules/learning/evaluate";
import { recordAnswer } from "@/modules/learning/service";
import { describeInterval } from "@/modules/review/scheduler";
import { rateReview } from "@/modules/review/service";

const answerInput = z.object({
  questionId: z.string().min(1).max(120),
  optionId: z.string().min(1).max(120),
});

export type ReviewAnswerResult =
  | {
      ok: true;
      correct: boolean;
      correctOptionId: string;
      explanation: string;
      responseId: string;
      /** True when the answer changed the schedule and can be rated. */
      scheduled: boolean;
      nextDue: string | null;
    }
  | { ok: false; message: string };

export async function submitReviewAnswerAction(
  input: unknown,
): Promise<ReviewAnswerResult> {
  const owner = await requireOwner();
  const parsed = answerInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That answer was not valid." };
  const result = evaluateAnswer(catalog, parsed.data.questionId, parsed.data.optionId);
  if (!result.ok) return { ok: false, message: "That answer was not valid." };

  try {
    const now = new Date();
    const saved = await recordAnswer(
      owner.id,
      parsed.data.questionId,
      parsed.data.optionId,
      result,
      "review",
      now,
    );
    revalidatePath("/review");
    revalidatePath("/");
    return {
      ok: true,
      correct: result.correct,
      correctOptionId: result.correctOptionId,
      explanation: result.explanation,
      responseId: saved.responseId,
      scheduled: saved.scheduled,
      nextDue: saved.nextDueAt ? describeInterval(saved.nextDueAt, now) : null,
    };
  } catch {
    return { ok: false, message: "Your answer could not be saved. Try again." };
  }
}

const rateInput = z.object({
  responseId: z.string().uuid(),
  confidence: z.enum(["hard", "good", "easy"]),
});

export type RateResult =
  | { ok: true; nextDue: string }
  | { ok: false; message: string };

export async function rateReviewAction(input: unknown): Promise<RateResult> {
  const owner = await requireOwner();
  const parsed = rateInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That rating was not valid." };
  try {
    const outcome = await rateReview(owner.id, parsed.data.responseId, parsed.data.confidence);
    if (!outcome.ok) return outcome;
    revalidatePath("/review");
    return { ok: true, nextDue: describeInterval(outcome.nextDueAt, new Date()) };
  } catch {
    return { ok: false, message: "Your rating could not be saved." };
  }
}
