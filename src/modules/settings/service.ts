import { eq } from "drizzle-orm";
import { cache } from "react";
import { getDb } from "@/db";
import { userSettings } from "@/db/schema";
import { defaultSettings, type SettingsInput } from "./schema";

/** Cached per request: the layout and the page both need it. */
export const getSettings = cache(async function getSettings(
  ownerId: string,
): Promise<SettingsInput> {
  const rows = await getDb()
    .select()
    .from(userSettings)
    .where(eq(userSettings.ownerId, ownerId))
    .limit(1);
  const row = rows[0];
  if (!row) return defaultSettings;
  return {
    showFurigana: row.showFurigana,
    showRomaji: row.showRomaji,
    jpTextSize: row.jpTextSize,
    theme: row.theme,
    readingFocus: row.readingFocus,
    dailyStudyMinutes: row.dailyStudyMinutes,
  };
});

export async function saveSettings(
  ownerId: string,
  input: SettingsInput,
): Promise<void> {
  await getDb()
    .insert(userSettings)
    .values({ ownerId, ...input })
    .onConflictDoUpdate({
      target: userSettings.ownerId,
      set: { ...input, updatedAt: new Date() },
    });
}
