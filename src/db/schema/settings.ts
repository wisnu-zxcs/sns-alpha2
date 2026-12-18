import {
  boolean,
  check,
  integer,
  pgEnum,
  pgTable,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { textSizeValues, themeValues } from "@/modules/settings/constants";
import { ownerProfile } from "./owner";

export const themePreference = pgEnum("theme_preference", themeValues);
export const jpTextSize = pgEnum("jp_text_size", textSizeValues);

/** Display and pacing preferences for the owner (one row per owner). */
export const userSettings = pgTable(
  "user_settings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: uuid("owner_id")
      .notNull()
      .unique()
      .references(() => ownerProfile.id, { onDelete: "cascade" }),
    showFurigana: boolean("show_furigana").notNull().default(true),
    showRomaji: boolean("show_romaji").notNull().default(true),
    jpTextSize: jpTextSize("jp_text_size").notNull().default("medium"),
    theme: themePreference("theme").notNull().default("system"),
    readingFocus: boolean("reading_focus").notNull().default(false),
    dailyStudyMinutes: integer("daily_study_minutes").notNull().default(30),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check(
      "user_settings_daily_minutes_chk",
      sql`${t.dailyStudyMinutes} between 5 and 480`,
    ),
  ],
);

export type UserSettingsRow = typeof userSettings.$inferSelect;
