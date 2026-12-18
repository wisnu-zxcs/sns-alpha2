"use client";

import { useActionState } from "react";
import type { SettingsInput } from "@/modules/settings/schema";
import { saveSettingsAction, type SettingsState } from "./actions";

const initial: SettingsState = { status: "idle" };

const field = "min-h-11 rounded-xl border border-line bg-surface px-3 py-2";

export function SettingsForm({ values }: { values: SettingsInput }) {
  const [state, action, pending] = useActionState(saveSettingsAction, initial);

  return (
    <form action={action} className="space-y-6">
      <fieldset className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <legend className="px-1 font-serif text-lg font-semibold">
          Japanese display
        </legend>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            name="showFurigana"
            defaultChecked={values.showFurigana}
            className="size-5 accent-[var(--primary)]"
          />
          <span>Show furigana (reading aids above kanji)</span>
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            name="showRomaji"
            defaultChecked={values.showRomaji}
            className="size-5 accent-[var(--primary)]"
          />
          <span>Show romaji (helpful for early stages)</span>
        </label>
        <label className="flex flex-col gap-1">
          <span>Japanese text size</span>
          <select
            name="jpTextSize"
            defaultValue={values.jpTextSize}
            className={field}
          >
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
          </select>
        </label>
        <p lang="ja" className="jp rounded-xl bg-surface-2 p-3">
          手を洗ってください。
        </p>
        <p className="text-sm text-ink-muted">
          The sample above follows your text size. Furigana and romaji
          preferences apply in Learn lessons now.
        </p>
      </fieldset>

      <fieldset className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <legend className="px-1 font-serif text-lg font-semibold">
          Comfort
        </legend>
        <label className="flex flex-col gap-1">
          <span>Theme</span>
          <select name="theme" defaultValue={values.theme} className={field}>
            <option value="system">Match my device</option>
            <option value="light">Warm light</option>
            <option value="dark">Warm dark</option>
          </select>
        </label>
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            name="readingFocus"
            defaultChecked={values.readingFocus}
            className="size-5 accent-[var(--primary)]"
          />
          <span>Reading focus mode (saved now; takes effect with exercises in Phase 2)</span>
        </label>
      </fieldset>

      <fieldset className="space-y-3 rounded-2xl border border-line bg-surface p-5">
        <legend className="px-1 font-serif text-lg font-semibold">
          Study pacing
        </legend>
        <label className="flex flex-col gap-1">
          <span>Daily study target (minutes)</span>
          <input
            type="number"
            name="dailyStudyMinutes"
            min={5}
            max={480}
            step={5}
            defaultValue={values.dailyStudyMinutes}
            className={`${field} w-32`}
          />
        </label>
        <p className="text-sm text-ink-muted">
          A realistic target you choose. Rest days and missed days are never
          penalized.
        </p>
      </fieldset>

      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-xl bg-primary px-5 py-2 font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
        >
          {pending ? "Saving…" : "Save settings"}
        </button>
        <p role="status" aria-live="polite" className="text-sm">
          {state.status === "saved" && (
            <span className="text-success-ink">✓ {state.message}</span>
          )}
          {state.status === "error" && (
            <span className="text-danger-ink">⚠ {state.message}</span>
          )}
        </p>
      </div>
    </form>
  );
}
