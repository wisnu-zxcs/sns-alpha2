import { transitivePrerequisites } from "@/modules/curriculum/graph";
import type { Catalog, LearningItem } from "@/modules/curriculum/schema";

/**
 * Deterministic multiple-choice exercises generated from the curriculum
 * (specification: no runtime AI, rule-based evaluation). Questions are not
 * stored: they are derived from content, so they cannot drift from it, and
 * their IDs are stable ("<itemId>#<kind>") so evidence can reference them.
 */

export const questionKindValues = ["sound", "character", "meaning"] as const;
export type QuestionKind = (typeof questionKindValues)[number];

export type QuestionOption = {
  /** The learning item this option stands for. */
  id: string;
  text: string;
  /** True when the text is Japanese and should use the Japanese font. */
  japanese: boolean;
};

export type Question = {
  id: string;
  kind: QuestionKind;
  lessonId: string;
  itemId: string;
  prompt: string;
  /** Japanese shown with the prompt, if any. */
  promptJa: string | null;
  options: QuestionOption[];
  correctOptionId: string;
  /** Shown after answering, whether right or wrong. */
  explanation: string;
};

/** What the browser receives: never the answer. */
export type PublicQuestion = Omit<Question, "correctOptionId" | "explanation">;

export const toPublicQuestion = (q: Question): PublicQuestion => ({
  id: q.id,
  kind: q.kind,
  lessonId: q.lessonId,
  itemId: q.itemId,
  prompt: q.prompt,
  promptJa: q.promptJa,
  options: q.options,
});

export const questionId = (itemId: string, kind: QuestionKind) =>
  `${itemId}#${kind}`;

export function parseQuestionId(
  id: string,
): { itemId: string; kind: QuestionKind } | null {
  const [itemId, kind, ...rest] = id.split("#");
  if (!itemId || rest.length > 0) return null;
  return (questionKindValues as readonly string[]).includes(kind)
    ? { itemId, kind: kind as QuestionKind }
    : null;
}

/** FNV-1a: a tiny stable hash so ordering is deterministic without RNG. */
function hash(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

const OPTION_COUNT = 4;

function optionFor(item: LearningItem, kind: QuestionKind): QuestionOption {
  if (kind === "sound") return { id: item.id, text: item.romaji, japanese: false };
  if (kind === "character") return { id: item.id, text: item.text, japanese: true };
  return { id: item.id, text: item.meaning, japanese: false };
}

/** Kana the learner can have met by this lesson (its own and prerequisites). */
function knownKanaItems(catalog: Catalog, lessonId: string): LearningItem[] {
  const lesson = catalog.lessons.find((l) => l.id === lessonId);
  if (!lesson) return [];
  const allowed = new Set<string>(lesson.competencyIds);
  for (const id of lesson.competencyIds)
    for (const pre of transitivePrerequisites(id, catalog.competencies))
      allowed.add(pre);
  return catalog.items.filter(
    (i) => i.kind === "kana" && i.competencyIds.every((c) => allowed.has(c)),
  );
}

function buildOne(
  catalog: Catalog,
  item: LearningItem,
  kind: QuestionKind,
): Question | null {
  const id = questionId(item.id, kind);
  const pool =
    kind === "meaning"
      ? catalog.items.filter((i) => i.kind !== "kana")
      : knownKanaItems(catalog, item.lessonId);

  const correct = optionFor(item, kind);
  const seen = new Set([correct.text]);
  const distractors = pool
    .filter((i) => i.id !== item.id)
    .sort((a, b) => hash(`${id}|d|${a.id}`) - hash(`${id}|d|${b.id}`))
    .map((i) => optionFor(i, kind))
    .filter((o) => {
      if (seen.has(o.text)) return false;
      seen.add(o.text);
      return true;
    })
    .slice(0, OPTION_COUNT - 1);

  // A choice needs at least one alternative to be a real question.
  if (distractors.length === 0) return null;

  const options = [correct, ...distractors].sort(
    (a, b) => hash(`${id}|o|${a.id}`) - hash(`${id}|o|${b.id}`),
  );

  if (kind === "sound") {
    return {
      id, kind, lessonId: item.lessonId, itemId: item.id,
      prompt: "Which sound does this character stand for?",
      promptJa: item.text,
      options,
      correctOptionId: item.id,
      explanation: `${item.text} is read "${item.romaji}".`,
    };
  }
  if (kind === "character") {
    return {
      id, kind, lessonId: item.lessonId, itemId: item.id,
      prompt: `Which character is "${item.romaji}"?`,
      promptJa: null,
      options,
      correctOptionId: item.id,
      explanation: `"${item.romaji}" is written ${item.text}.`,
    };
  }
  return {
    id, kind, lessonId: item.lessonId, itemId: item.id,
    prompt: "What does this mean?",
    promptJa: item.text,
    options,
    correctOptionId: item.id,
    explanation: `${item.text} (${item.romaji}) means "${item.meaning}".`,
  };
}

/** All practice questions for a lesson, in the lesson's item order. */
export function buildLessonQuestions(
  catalog: Catalog,
  lessonId: string,
): Question[] {
  const items = catalog.items
    .filter((i) => i.lessonId === lessonId)
    .sort((a, b) => a.order - b.order);
  const questions: Question[] = [];
  for (const item of items) {
    const kinds: QuestionKind[] =
      item.kind === "kana" ? ["sound", "character"] : ["meaning"];
    for (const kind of kinds) {
      const q = buildOne(catalog, item, kind);
      if (q) questions.push(q);
    }
  }
  return questions;
}

export function findQuestion(
  catalog: Catalog,
  id: string,
): Question | undefined {
  const parsed = parseQuestionId(id);
  if (!parsed) return undefined;
  const item = catalog.items.find((i) => i.id === parsed.itemId);
  if (!item) return undefined;
  return buildOne(catalog, item, parsed.kind) ?? undefined;
}
