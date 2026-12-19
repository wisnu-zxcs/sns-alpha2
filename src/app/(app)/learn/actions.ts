"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { catalog } from "@/content/curriculum";
import { requireOwner } from "@/lib/auth/owner";
import { findLesson } from "@/modules/curriculum/queries";
import { lessonSlug } from "@/modules/curriculum/slug";
import { evaluateAnswer } from "@/modules/learning/evaluate";
import {
  markLessonComplete,
  markLessonInProgress,
  recordAnswer,
} from "@/modules/learning/service";

const answerInput = z.object({
  questionId: z.string().min(1).max(120),
  optionId: z.string().min(1).max(120),
});

export type AnswerResult =
  | {
      ok: true;
      correct: boolean;
      correctOptionId: string;
      explanation: string;
      attemptNumber: number;
    }
  | { ok: false; message: string };

export async function submitAnswerAction(input: unknown): Promise<AnswerResult> {
  // Authorization is enforced here, independent of the page or proxy.
  const owner = await requireOwner();
  const parsed = answerInput.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That answer was not valid." };

  const result = evaluateAnswer(
    catalog,
    parsed.data.questionId,
    parsed.data.optionId,
  );
  if (!result.ok) return { ok: false, message: "That answer was not valid." };

  try {
    const { attemptNumber } = await recordAnswer(
      owner.id,
      parsed.data.questionId,
      parsed.data.optionId,
      result,
    );
    revalidatePath("/learn", "layout");
    return {
      ok: true,
      correct: result.correct,
      correctOptionId: result.correctOptionId,
      explanation: result.explanation,
      attemptNumber,
    };
  } catch {
    return { ok: false, message: "Your answer could not be saved. Try again." };
  }
}

const lessonInput = z.object({ lessonId: z.string().min(1).max(120) });

async function lessonAction(
  formData: FormData,
  run: (ownerId: string, lessonId: string) => Promise<void>,
) {
  const owner = await requireOwner();
  const parsed = lessonInput.safeParse({ lessonId: formData.get("lessonId") });
  if (!parsed.success) return;
  const lesson = findLesson(catalog, parsed.data.lessonId);
  if (!lesson) return;
  await run(owner.id, lesson.id);
  revalidatePath(`/learn/${lessonSlug(lesson.id)}`);
  revalidatePath("/learn");
  revalidatePath("/");
}

export async function completeLessonAction(formData: FormData): Promise<void> {
  await lessonAction(formData, markLessonComplete);
}

export async function reopenLessonAction(formData: FormData): Promise<void> {
  await lessonAction(formData, markLessonInProgress);
}
