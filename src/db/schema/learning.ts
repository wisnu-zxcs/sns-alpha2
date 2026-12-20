import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { competency, learningItem, lesson } from "./curriculum";
import { ownerProfile } from "./owner";

/**
 * Learner history (Phase 2).
 *
 * Completion and evidence are deliberately separate: `lesson_progress` records
 * what the learner has done, while `question_response` and
 * `competency_evidence` record what answers showed. Neither claims mastery;
 * a mastery model arrives in Phase 3 and will read the evidence.
 */

export const lessonProgressStatusEnum = pgEnum("lesson_progress_status", [
  "in_progress",
  "completed",
]);

export const questionKindEnum = pgEnum("question_kind", [
  "sound",
  "character",
  "meaning",
]);

export const responseSourceEnum = pgEnum("response_source", [
  "practice",
  "review",
  "game",
]);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => ownerProfile.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lesson.id, { onDelete: "restrict" }),
    status: lessonProgressStatusEnum("status").notNull().default("in_progress"),
    startedAt: timestamp("started_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    unique("lesson_progress_owner_lesson_unique").on(t.ownerId, t.lessonId),
    check(
      "lesson_progress_completed_chk",
      sql`${t.status} <> 'completed' or ${t.completedAt} is not null`,
    ),
  ],
);

/** One row per submitted answer. Rows are never edited. */
export const questionResponse = pgTable(
  "question_response",
  {
    id: uuid("id").primaryKey(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => ownerProfile.id, { onDelete: "cascade" }),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lesson.id, { onDelete: "restrict" }),
    questionId: text("question_id").notNull(),
    questionKind: questionKindEnum("question_kind").notNull(),
    itemId: text("item_id")
      .notNull()
      .references(() => learningItem.id, { onDelete: "restrict" }),
    selectedItemId: text("selected_item_id")
      .notNull()
      .references(() => learningItem.id, { onDelete: "restrict" }),
    /** Where the answer came from; the mastery model weighs review separately. */
    source: responseSourceEnum("source").notNull().default("practice"),
    isCorrect: boolean("is_correct").notNull(),
    attemptNumber: integer("attempt_number").notNull(),
    respondedAt: timestamp("responded_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("question_response_owner_question_idx").on(t.ownerId, t.questionId),
    index("question_response_owner_lesson_idx").on(t.ownerId, t.lessonId),
    check("question_response_attempt_chk", sql`${t.attemptNumber} >= 1`),
  ],
);

/** What a response says about each competency the question exercises. */
export const competencyEvidence = pgTable(
  "competency_evidence",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => ownerProfile.id, { onDelete: "cascade" }),
    competencyId: text("competency_id")
      .notNull()
      .references(() => competency.id, { onDelete: "restrict" }),
    responseId: uuid("response_id")
      .notNull()
      .references(() => questionResponse.id, { onDelete: "cascade" }),
    isCorrect: boolean("is_correct").notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("competency_evidence_owner_competency_idx").on(
      t.ownerId,
      t.competencyId,
    ),
    unique("competency_evidence_response_competency_unique").on(
      t.responseId,
      t.competencyId,
    ),
  ],
);
