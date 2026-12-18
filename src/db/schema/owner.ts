import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

/**
 * The one and only owner of this SNS instance.
 *
 * `is_singleton` is always true and unique, so the database itself refuses
 * a second owner row. `auth_user_id` links to the Neon Auth user.
 */
export const ownerProfile = pgTable(
  "owner_profile",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authUserId: text("auth_user_id").notNull().unique(),
    email: text("email").notNull(),
    displayName: text("display_name"),
    isSingleton: boolean("is_singleton").notNull().default(true).unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [check("owner_profile_singleton_chk", sql`${t.isSingleton} = true`)],
);

export type OwnerProfile = typeof ownerProfile.$inferSelect;
