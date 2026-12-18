import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  check,
  date,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  unique,
} from "drizzle-orm/pg-core";
import {
  assessmentMethodValues,
  competencyGroupValues,
  contentStatusValues,
  learningItemKindValues,
  sswLevelValues,
  type LessonSection,
  type RubySegment,
} from "@/modules/curriculum/schema";

/**
 * Curriculum mirror (specification 6, 12.2).
 *
 * The typed content in src/content/curriculum is the source of truth. These
 * tables are filled by the generated seed (src/db/seed) so that learner
 * evidence in later phases can reference stable content IDs with real
 * foreign keys. IDs are the stable text IDs from the content files.
 */

export const contentStatusEnum = pgEnum("content_status", contentStatusValues);
export const competencyGroupEnum = pgEnum(
  "competency_group",
  competencyGroupValues,
);
export const sswLevelEnum = pgEnum("ssw_level", sswLevelValues);
export const learningItemKindEnum = pgEnum(
  "learning_item_kind",
  learningItemKindValues,
);
export const assessmentMethodEnum = pgEnum(
  "assessment_method",
  assessmentMethodValues,
);
export const contentTypeEnum = pgEnum("content_type", ["lesson", "item"]);

/** Columns shared by every governed content entity (specification 6.2). */
const meta = () => ({
  status: contentStatusEnum("status").notNull().default("provisional"),
  version: integer("version").notNull().default(1),
  referenceIds: text("reference_ids").array().notNull().default(sql`'{}'::text[]`),
  author: text("author"),
  reviewer: text("reviewer"),
  createdOn: date("created_on", { mode: "string" }).notNull(),
  updatedOn: date("updated_on", { mode: "string" }).notNull(),
});

/** "Verified" needs a named reviewer and at least one reference. */
const verifiedNeedsReview = (
  name: string,
  t: { status: AnyPgColumn; reviewer: AnyPgColumn; referenceIds: AnyPgColumn },
) =>
  check(
    name,
    sql`${t.status} <> 'verified' or (${t.reviewer} is not null and cardinality(${t.referenceIds}) > 0)`,
  );

export const contentRelease = pgTable("content_release", {
  id: text("id").primaryKey(),
  version: text("version").notNull().unique(),
  releasedOn: date("released_on", { mode: "string" }).notNull(),
  notes: text("notes").notNull(),
});

export const contentReference = pgTable("content_reference", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  organization: text("organization").notNull(),
  url: text("url"),
  publication: text("publication"),
  accessedOn: date("accessed_on", { mode: "string" }),
  licenceNote: text("licence_note"),
  supports: text("supports").array().notNull().default(sql`'{}'::text[]`),
});

export const competency = pgTable(
  "competency",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    group: competencyGroupEnum("group").notNull(),
    description: text("description").notNull(),
    objectives: text("objectives").array().notNull(),
    assessmentMethods: assessmentMethodEnum("assessment_methods")
      .array()
      .notNull(),
    sswLevel: sswLevelEnum("ssw_level"),
    ...meta(),
  },
  (t) => [verifiedNeedsReview("competency_verified_chk", t)],
);

export const competencyPrerequisite = pgTable(
  "competency_prerequisite",
  {
    competencyId: text("competency_id")
      .notNull()
      .references(() => competency.id, { onDelete: "cascade" }),
    prerequisiteId: text("prerequisite_id")
      .notNull()
      .references(() => competency.id, { onDelete: "restrict" }),
  },
  (t) => [
    primaryKey({ columns: [t.competencyId, t.prerequisiteId] }),
    check(
      "competency_prerequisite_not_self_chk",
      sql`${t.competencyId} <> ${t.prerequisiteId}`,
    ),
  ],
);

const hierarchyColumns = () => ({
  title: text("title").notNull(),
  titleJa: text("title_ja"),
  description: text("description").notNull(),
  position: integer("position").notNull(),
});

export const learningStage = pgTable(
  "learning_stage",
  {
    id: text("id").primaryKey(),
    ...hierarchyColumns(),
    ...meta(),
  },
  (t) => [
    unique("learning_stage_position_unique").on(t.position),
    verifiedNeedsReview("learning_stage_verified_chk", t),
  ],
);

export const curriculumModule = pgTable(
  "curriculum_module",
  {
    id: text("id").primaryKey(),
    stageId: text("stage_id")
      .notNull()
      .references(() => learningStage.id, { onDelete: "restrict" }),
    ...hierarchyColumns(),
    ...meta(),
  },
  (t) => [
    unique("curriculum_module_position_unique").on(t.stageId, t.position),
    verifiedNeedsReview("curriculum_module_verified_chk", t),
  ],
);

export const unit = pgTable(
  "unit",
  {
    id: text("id").primaryKey(),
    moduleId: text("module_id")
      .notNull()
      .references(() => curriculumModule.id, { onDelete: "restrict" }),
    ...hierarchyColumns(),
    ...meta(),
  },
  (t) => [
    unique("unit_position_unique").on(t.moduleId, t.position),
    verifiedNeedsReview("unit_verified_chk", t),
  ],
);

export const lesson = pgTable(
  "lesson",
  {
    id: text("id").primaryKey(),
    unitId: text("unit_id")
      .notNull()
      .references(() => unit.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
    title: text("title").notNull(),
    titleJa: text("title_ja"),
    summary: text("summary").notNull(),
    objectives: text("objectives").array().notNull(),
    sections: jsonb("sections").$type<LessonSection[]>().notNull(),
    estimatedMinutes: integer("estimated_minutes").notNull(),
    levelTags: text("level_tags").array().notNull().default(sql`'{}'::text[]`),
    sswTags: text("ssw_tags").array().notNull().default(sql`'{}'::text[]`),
    nextStep: text("next_step").notNull(),
    ...meta(),
  },
  (t) => [
    unique("lesson_position_unique").on(t.unitId, t.position),
    check("lesson_minutes_chk", sql`${t.estimatedMinutes} between 1 and 120`),
    verifiedNeedsReview("lesson_verified_chk", t),
  ],
);

export const learningItem = pgTable(
  "learning_item",
  {
    id: text("id").primaryKey(),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lesson.id, { onDelete: "restrict" }),
    position: integer("position").notNull(),
    kind: learningItemKindEnum("kind").notNull(),
    text: text("text").notNull(),
    reading: text("reading").notNull(),
    romaji: text("romaji").notNull(),
    meaning: text("meaning").notNull(),
    usageNote: text("usage_note"),
    alternateWriting: jsonb("alternate_writing").$type<{
      ruby: RubySegment[];
    }>(),
    sswTags: text("ssw_tags").array().notNull().default(sql`'{}'::text[]`),
    ...meta(),
  },
  (t) => [
    unique("learning_item_position_unique").on(t.lessonId, t.position),
    verifiedNeedsReview("learning_item_verified_chk", t),
  ],
);

/** Which competencies a lesson or item develops. */
export const contentCompetency = pgTable(
  "content_competency",
  {
    contentType: contentTypeEnum("content_type").notNull(),
    contentId: text("content_id").notNull(),
    competencyId: text("competency_id")
      .notNull()
      .references(() => competency.id, { onDelete: "restrict" }),
  },
  (t) => [primaryKey({ columns: [t.contentType, t.contentId, t.competencyId] })],
);

export type CompetencyRow = typeof competency.$inferSelect;
export type LessonRow = typeof lesson.$inferSelect;
