import type { Catalog } from "@/modules/curriculum/schema";
import { findQuestion } from "./questions";

export type Evaluation =
  | { ok: false; reason: "unknown_question" | "invalid_option" }
  | {
      ok: true;
      correct: boolean;
      correctOptionId: string;
      explanation: string;
      lessonId: string;
      itemId: string;
      kind: string;
    };

/**
 * Rule-based, deterministic answer check. The server recomputes the question
 * from content, so the browser cannot choose what counts as correct.
 */
export function evaluateAnswer(
  catalog: Catalog,
  questionId: string,
  selectedOptionId: string,
): Evaluation {
  const q = findQuestion(catalog, questionId);
  if (!q) return { ok: false, reason: "unknown_question" };
  if (!q.options.some((o) => o.id === selectedOptionId))
    return { ok: false, reason: "invalid_option" };
  return {
    ok: true,
    correct: selectedOptionId === q.correctOptionId,
    correctOptionId: q.correctOptionId,
    explanation: q.explanation,
    lessonId: q.lessonId,
    itemId: q.itemId,
    kind: q.kind,
  };
}
