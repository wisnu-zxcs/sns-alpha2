# Contributing and Version Control

This is a private single-owner project, but it follows the discipline in section 14 of the specification. These rules apply equally to the owner and to AI builders.

## Branches

- `main` is always deployable and is protected by CI. Merging to `main` deploys to production on Vercel.
- Work on a short-lived branch named `<type>/<scope>`, for example `feat/phase-1-curriculum` or `fix/exam-scoring`.
- One pull request per meaningful, testable step. Each roadmap phase is split into small pull requests.

## Commits (Conventional Commits)

Format: `type(scope): imperative summary`

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`, `perf`, `build`, `ci`. Examples:

- `feat(learning): add lesson progression`
- `fix(exams): correct section scoring`
- `docs(readme): clarify product roadmap`

Do not use vague messages such as `update`, `changes`, or `final`. Keep each commit focused.

## Two version tracks

| Track | What it versions | Scheme | Where |
| --- | --- | --- | --- |
| App | The running application | SemVer, `0.x` until the first complete learning release | `package.json`, `CHANGELOG.md` headings `App X.Y.Z` |
| Spec | The product specification | SemVer | `CHANGELOG.md` headings `Spec X.Y.Z` |

Bump rules for the app:

- **MAJOR**: incompatible data model, behavior, or product contract change (after 1.0).
- **MINOR**: backward-compatible feature or substantial capability. Pre-1.0, each completed phase step is a MINOR bump.
- **PATCH**: backward-compatible fix or refinement.

A pull request that changes user-visible behavior must update `CHANGELOG.md`. A test enforces that the `package.json` version has a dated `App` entry.

## Changelog

Keep `CHANGELOG.md` in Keep a Changelog style with the groups `Added`, `Changed`, `Fixed`, `Removed`, `Security`, `Deprecated`. One bullet per line (no hard wrapping). Never rewrite history to hide regressions.

## Pull request contents

Every pull request description states: purpose, what changed and which files or modules, tests run and results, migration impact, known limitations, the changelog entry, the suggested version bump, and the Conventional Commit summary. See `.github/PULL_REQUEST_TEMPLATE.md`.

## Database migrations

Schema changes are versioned Drizzle migrations committed with the code. Procedure and backup steps are in `docs/operations.md`. Never edit a migration that has been applied; add a new one.

## Content rules

Never label sample or generated content as Verified. Never invent official JLPT/JFT questions or thresholds. See specification sections 6 and 18.

## Notes for AI builders

- Read `AGENTS.md`: this Next.js version differs from older releases, and its bundled docs are in `node_modules/next/dist/docs/`.
- After every change: summarize it, list affected files, state tests run, note limitations, update the changelog, propose a commit message, and say whether a version bump or migration is needed.
- Do not claim a commit, pull request, push, or deployment happened unless a tool actually performed it.
