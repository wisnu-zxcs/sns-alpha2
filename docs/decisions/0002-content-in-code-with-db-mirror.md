# 0002 — Curriculum content lives in code and is mirrored to the database

- Status: Accepted
- Date: 2026-12-19
- Phase: 1

## Context

The specification wants developer-managed curriculum with provenance and status (sections 6 and 12), and later phases need learner evidence that references stable content IDs.

## Decision

1. Content is typed, Zod-validated TypeScript in `src/content/curriculum` and is the source of truth.
2. A pure builder generates an idempotent SQL seed that mirrors it into Postgres, so evidence tables can use foreign keys. A test fails if the committed seed differs from the content.
3. Learn pages read the in-code catalog, so lessons render without database reads and cannot drift from what was validated.
4. A cross-reference validator runs in tests: unique IDs, known prerequisites, no cycles, contiguous ordering, romaji matches readings, and "Verified" requires a reviewer and a reference.
5. Lesson prerequisites are derived from the competencies a lesson teaches. They produce "Suggested after" guidance, never a lock.
6. All AI-drafted content is `provisional` with no reviewer. No references are invented.

## Consequences

- Content review is a normal pull request, with version history in Git.
- Two copies of content exist (code and database); the seed test keeps them aligned.
- Removing content needs an explicit migration, which protects learner evidence.
- Editing content in an admin UI is out of scope.
