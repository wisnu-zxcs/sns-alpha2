import { z } from "zod";
import { textSizeValues, themeValues } from "./constants";

export const settingsInputSchema = z.object({
  showFurigana: z.boolean(),
  showRomaji: z.boolean(),
  jpTextSize: z.enum(textSizeValues),
  theme: z.enum(themeValues),
  readingFocus: z.boolean(),
  dailyStudyMinutes: z.coerce.number().int().min(5).max(480),
});

export type SettingsInput = z.infer<typeof settingsInputSchema>;

/** Defaults suit an absolute beginner; the owner can change everything. */
export const defaultSettings: SettingsInput = {
  showFurigana: true,
  showRomaji: true,
  jpTextSize: "medium",
  theme: "system",
  readingFocus: false,
  dailyStudyMinutes: 30,
};

export type ParseResult =
  | { ok: true; data: SettingsInput }
  | { ok: false; error: string };

/** Parse the settings form. Unchecked checkboxes are absent from FormData. */
export function parseSettingsForm(formData: FormData): ParseResult {
  const result = settingsInputSchema.safeParse({
    showFurigana: formData.get("showFurigana") === "on",
    showRomaji: formData.get("showRomaji") === "on",
    jpTextSize: formData.get("jpTextSize"),
    theme: formData.get("theme"),
    readingFocus: formData.get("readingFocus") === "on",
    dailyStudyMinutes: formData.get("dailyStudyMinutes"),
  });
  if (!result.success) {
    return {
      ok: false,
      error: "Please check your settings. Daily study time must be 5 to 480 minutes.",
    };
  }
  return { ok: true, data: result.data };
}
