import type { ContentRelease, Reference } from "@/modules/curriculum/schema";

/**
 * External references. Intentionally empty: no source has been consulted or
 * cited yet, and SNS must not invent attributions (specification 0.9).
 * Add a reference here only when a real source has been checked, and then
 * link it from the content it supports.
 */
export const references: Reference[] = [];

export const release: ContentRelease = {
  id: "release.0.1.0",
  version: "0.1.0",
  releasedOn: "2026-12-18",
  notes:
    "Initial beginner path: hiragana vowels, K-row, first words, and one hygiene phrase. All content is provisional (AI-drafted, awaiting human review).",
};
