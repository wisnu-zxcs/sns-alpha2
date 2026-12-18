import { z } from "zod";

/**
 * Curriculum domain model (specification sections 3, 6).
 *
 * Content is developer-managed and lives in src/content/curriculum. It is
 * validated here and mirrored into Postgres by a repeatable seed so learner
 * evidence (Phase 2) can reference stable content IDs.
 */

// ---- Content status (specification 6.1) -----------------------------------

export const contentStatusValues = [
  "verified",
  "reviewed_practice",
  "provisional",
  "experimental",
] as const;
export type ContentStatus = (typeof contentStatusValues)[number];

export const contentStatusInfo: Record<
  ContentStatus,
  { label: string; icon: string; description: string }
> = {
  verified: {
    label: "Verified",
    icon: "✔",
    description:
      "Reviewed against reliable references and checked for correctness.",
  },
  reviewed_practice: {
    label: "Reviewed practice",
    icon: "◑",
    description:
      "Checked for usefulness and correctness, but not designated core verified curriculum.",
  },
  provisional: {
    label: "Provisional",
    icon: "◔",
    description:
      "Drafted but not yet reviewed by a human. Treat it as a study aid, not as checked curriculum.",
  },
  experimental: {
    label: "Experimental",
    icon: "◇",
    description:
      "Exploratory material. It cannot determine formal mastery or exam readiness.",
  },
};

// ---- Competency vocabulary (specification 3.3, 3.6) ------------------------

export const competencyGroupValues = [
  "kana",
  "kanji",
  "vocabulary",
  "grammar",
  "listening",
  "reading",
  "sentence_construction",
  "functional_conversation",
  "workplace_instruction",
  "ssw_workplace_vocabulary",
  "ssw_hygiene_sanitation",
] as const;
export type CompetencyGroup = (typeof competencyGroupValues)[number];

export const competencyGroupLabel: Record<CompetencyGroup, string> = {
  kana: "Hiragana and katakana",
  kanji: "Kanji",
  vocabulary: "Vocabulary",
  grammar: "Grammar",
  listening: "Listening",
  reading: "Reading",
  sentence_construction: "Sentence construction",
  functional_conversation: "Functional conversation",
  workplace_instruction: "Workplace instructions",
  ssw_workplace_vocabulary: "SSW: workplace vocabulary",
  ssw_hygiene_sanitation: "SSW: hygiene and sanitation",
};

export const sswLevelValues = [
  "introduction",
  "familiarization",
  "application",
  "specialization",
] as const;
export type SswLevel = (typeof sswLevelValues)[number];

export const sswLevelLabel: Record<SswLevel, string> = {
  introduction: "Introduction",
  familiarization: "Familiarization",
  application: "Application",
  specialization: "Specialization",
};

export const assessmentMethodValues = [
  "structured_practice",
  "review",
  "formal_assessment",
] as const;
export type AssessmentMethod = (typeof assessmentMethodValues)[number];

export const learningItemKindValues = ["kana", "word", "phrase"] as const;
export type LearningItemKind = (typeof learningItemKindValues)[number];

// ---- Stable IDs ------------------------------------------------------------

const idOf = (prefix: string) =>
  z
    .string()
    .regex(
      new RegExp(`^${prefix}\\.[a-z0-9]+(?:[.-][a-z0-9]+)*$`),
      `ID must look like "${prefix}.something-stable"`,
    );

export const stageId = idOf("stage");
export const moduleId = idOf("mod");
export const unitId = idOf("unit");
export const lessonId = idOf("lesson");
export const itemId = idOf("item");
export const competencyId = idOf("comp");
export const referenceId = idOf("ref");

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD");

// ---- Shared content metadata (specification 6.2) ---------------------------

export const contentMetaSchema = z.object({
  status: z.enum(contentStatusValues),
  version: z.number().int().min(1),
  referenceIds: z.array(referenceId),
  author: z.string().min(1).nullable(),
  reviewer: z.string().min(1).nullable(),
  createdOn: isoDate,
  updatedOn: isoDate,
});
export type ContentMeta = z.infer<typeof contentMetaSchema>;

// ---- Entities --------------------------------------------------------------

export const competencySchema = contentMetaSchema.extend({
  id: competencyId,
  title: z.string().min(1),
  group: z.enum(competencyGroupValues),
  description: z.string().min(1),
  objectives: z.array(z.string().min(1)).min(1),
  prerequisiteIds: z.array(competencyId),
  assessmentMethods: z.array(z.enum(assessmentMethodValues)).min(1),
  sswLevel: z.enum(sswLevelValues).nullable(),
});
export type Competency = z.infer<typeof competencySchema>;

/** Ruby (furigana) segment: `reading` is omitted for text that needs none. */
export const rubySegmentSchema = z.object({
  base: z.string().min(1),
  reading: z.string().min(1).optional(),
});
export type RubySegment = z.infer<typeof rubySegmentSchema>;

export const learningItemSchema = contentMetaSchema.extend({
  id: itemId,
  lessonId,
  order: z.number().int().min(1),
  kind: z.enum(learningItemKindValues),
  /** The Japanese as it is displayed (hiragana-only in early stages). */
  text: z.string().min(1),
  /** Kana-only reading, used to verify the romaji. */
  reading: z.string().min(1),
  romaji: z.string().min(1),
  meaning: z.string().min(1),
  usageNote: z.string().min(1).nullable(),
  /** A kanji writing the learner will meet later, shown with furigana. */
  alternateWriting: z
    .object({ ruby: z.array(rubySegmentSchema).min(1) })
    .nullable(),
  competencyIds: z.array(competencyId).min(1),
  sswTags: z.array(z.string().min(1)),
});
export type LearningItem = z.infer<typeof learningItemSchema>;

export const lessonSectionSchema = z.object({
  heading: z.string().min(1),
  paragraphs: z.array(z.string().min(1)).min(1),
});
export type LessonSection = z.infer<typeof lessonSectionSchema>;

export const lessonSchema = contentMetaSchema.extend({
  id: lessonId,
  unitId,
  order: z.number().int().min(1),
  title: z.string().min(1),
  titleJa: z.string().min(1).nullable(),
  summary: z.string().min(1),
  objectives: z.array(z.string().min(1)).min(1),
  /** Competencies this lesson develops. Prerequisites are derived from them. */
  competencyIds: z.array(competencyId).min(1),
  sections: z.array(lessonSectionSchema).min(1),
  estimatedMinutes: z.number().int().min(1).max(120),
  levelTags: z.array(z.string().min(1)),
  sswTags: z.array(z.string().min(1)),
  nextStep: z.string().min(1),
});
export type Lesson = z.infer<typeof lessonSchema>;

const hierarchyBase = contentMetaSchema.extend({
  title: z.string().min(1),
  titleJa: z.string().min(1).nullable(),
  description: z.string().min(1),
  order: z.number().int().min(1),
});

export const stageSchema = hierarchyBase.extend({ id: stageId });
export const moduleSchema = hierarchyBase.extend({ id: moduleId, stageId });
export const unitSchema = hierarchyBase.extend({ id: unitId, moduleId });
export type Stage = z.infer<typeof stageSchema>;
export type CurriculumModule = z.infer<typeof moduleSchema>;
export type Unit = z.infer<typeof unitSchema>;

export const referenceSchema = z.object({
  id: referenceId,
  title: z.string().min(1),
  organization: z.string().min(1),
  url: z.string().url().nullable(),
  publication: z.string().min(1).nullable(),
  accessedOn: isoDate.nullable(),
  licenceNote: z.string().min(1).nullable(),
  /** Content IDs this source supports. */
  supports: z.array(z.string().min(1)),
});
export type Reference = z.infer<typeof referenceSchema>;

export const releaseSchema = z.object({
  id: z.string().regex(/^release\.\d+\.\d+\.\d+$/),
  version: z.string().regex(/^\d+\.\d+\.\d+$/),
  releasedOn: isoDate,
  notes: z.string().min(1),
});
export type ContentRelease = z.infer<typeof releaseSchema>;

export const catalogSchema = z.object({
  release: releaseSchema,
  references: z.array(referenceSchema),
  competencies: z.array(competencySchema),
  stages: z.array(stageSchema),
  modules: z.array(moduleSchema),
  units: z.array(unitSchema),
  lessons: z.array(lessonSchema),
  items: z.array(learningItemSchema),
});
export type Catalog = z.infer<typeof catalogSchema>;
