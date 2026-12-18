import type { ContentMeta } from "@/modules/curriculum/schema";

/**
 * Metadata for content drafted by an AI assistant and NOT yet reviewed by a
 * human. Per specification 6.1 this must be "provisional" and must never be
 * presented as verified. When a person reviews an item against reliable
 * references, create a new version with status, reviewer, and referenceIds
 * set (a test enforces the rules for "verified").
 */
export const aiDraft: ContentMeta = {
  status: "provisional",
  version: 1,
  referenceIds: [],
  author: "AI draft (Claude)",
  reviewer: null,
  createdOn: "2026-12-18",
  updatedOn: "2026-12-18",
};
