import { describe, expect, it } from "vitest";
import {
  defaultSettings,
  parseSettingsForm,
  settingsInputSchema,
} from "@/modules/settings/schema";

function form(entries: Record<string, string>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(entries)) data.set(key, value);
  return data;
}

describe("settings schema", () => {
  it("accepts the defaults", () => {
    expect(settingsInputSchema.safeParse(defaultSettings).success).toBe(true);
  });

  it("treats absent checkboxes as false", () => {
    const result = parseSettingsForm(
      form({ jpTextSize: "large", theme: "dark", dailyStudyMinutes: "45" }),
    );
    expect(result).toEqual({
      ok: true,
      data: {
        showFurigana: false,
        showRomaji: false,
        jpTextSize: "large",
        theme: "dark",
        readingFocus: false,
        dailyStudyMinutes: 45,
      },
    });
  });

  it("reads checked checkboxes", () => {
    const result = parseSettingsForm(
      form({
        showFurigana: "on",
        showRomaji: "on",
        readingFocus: "on",
        jpTextSize: "medium",
        theme: "system",
        dailyStudyMinutes: "30",
      }),
    );
    expect(result.ok && result.data.showFurigana).toBe(true);
    expect(result.ok && result.data.readingFocus).toBe(true);
  });

  it("rejects out-of-range study minutes", () => {
    for (const minutes of ["4", "481", "-10", "abc", ""]) {
      const result = parseSettingsForm(
        form({ jpTextSize: "medium", theme: "system", dailyStudyMinutes: minutes }),
      );
      expect(result.ok).toBe(false);
    }
  });

  it("rejects unknown theme or text size", () => {
    expect(
      parseSettingsForm(
        form({ jpTextSize: "huge", theme: "system", dailyStudyMinutes: "30" }),
      ).ok,
    ).toBe(false);
    expect(
      parseSettingsForm(
        form({ jpTextSize: "medium", theme: "neon", dailyStudyMinutes: "30" }),
      ).ok,
    ).toBe(false);
  });

  it("does not impose a 120-180 minute default (specification 4.9)", () => {
    expect(defaultSettings.dailyStudyMinutes).toBeLessThan(120);
  });
});
