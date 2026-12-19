import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { learningItem, lesson } from "./curriculum";
import { questionResponse } from "./learning";
import { ownerProfile } from "./owner";

/**
 * Spaced review (Phase 3). `review_item` is the current schedule for one
 * question; `review_log` is the item-level history that explains how it got
 * there, so the algorithm can be tuned or replaced later.
 */

export const reviewGradeEnum = pgEnum("review_grade", [
  "again",
  "hard",
  "good",
  "easy",
]);

export const reviewItem = pgTable(
  "review_item",
  {
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => ownerProfile.id, { onDelete: "cascade" }),
    questionId: text("question_id").notNull(),
    lessonId: text("lesson_id")
      .notNull()
      .references(() => lesson.id, { onDelete: "restrict" }),
    itemId: text("item_id")
      .notNull()
      .references(() => learningItem.id, { onDelete: "restrict" }),
    ease: real("ease").notNull().default(2.5),
    intervalDays: integer("interval_days").notNull().default(0),
    repetitions: integer("repetitions").notNull().default(0),
    lapses: integer("lapses").notNull().default(0),
    dueAt: timestamp("due_at", { withTimezone: true }).notNull(),
    lastReviewedAt: timestamp("last_reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    primaryKey({ columns: [t.ownerId, t.questionId] }),
    index("review_item_owner_due_idx").on(t.ownerId, t.dueAt),
    check("review_item_ease_chk", sql`${t.ease} >= 1.3`),
    check(
      "review_item_counts_chk",
      sql`${t.intervalDays} >= 0 and ${t.repetitions} >= 0 and ${t.lapses} >= 0`,
    ),
  ],
);

export const reviewLog = pgTable(
  "review_log",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .references(() => ownerProfile.id, { onDelete: "cascade" }),
    questionId: text("question_id").notNull(),
    responseId: uuid("response_id")
      .notNull()
      .unique()
      .references(() => questionResponse.id, { onDelete: "cascade" }),
    grade: reviewGradeEnum("grade").notNull(),
    /** True once the learner chose Hard/Good/Easy after a correct answer. */
    confidenceSet: boolean("confidence_set").notNull().default(false),
    /** False for "review anyway" answers on items that were not due. */
    scheduled: boolean("scheduled").notNull(),
    easeBefore: real("ease_before").notNull(),
    intervalBefore: integer("interval_before").notNull(),
    repetitionsBefore: integer("repetitions_before").notNull(),
    lapsesBefore: integer("lapses_before").notNull(),
    easeAfter: real("ease_after").notNull(),
    intervalAfter: integer("interval_after").notNull(),
    repetitionsAfter: integer("repetitions_after").notNull(),
    lapsesAfter: integer("lapses_after").notNull(),
    dueAtAfter: timestamp("due_at_after", { withTimezone: true }).notNull(),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [index("review_log_owner_question_idx").on(t.ownerId, t.questionId)],
);
