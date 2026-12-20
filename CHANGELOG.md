# Changelog

All notable changes to Specified Nihon-go Skills (SNS) are documented here.

The format follows the principles of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). SNS keeps two version tracks, and every release heading says which one it belongs to:

- **App** releases are the running application. They use [Semantic Versioning](https://semver.org/) and stay in `0.x` (pre-1.0, may change) until the first complete learning release.
- **Spec** releases are the product specification (`SNS Master AI Generation Specification`). The spec baseline is v2.0.0.

## [Unreleased]

### Planned

- Phase 4, part 2 (App 0.7.0): Simulation Lab with deterministic branching scenarios.

## [App 0.6.0] - 2026-12-20

Phase 4, part 1: the Game Zone. Games are optional, use only material you have met, and never gate the curriculum.

### Added

- Game Zone hub explaining how games count as evidence, with three bands: Familiar, Challenge and Mastery Challenge.
- **Kotoba Quest**: match four clues to their readings or meanings.
- **Nihongo Detective**: read six claims and spot which contain a mistake.
- Lesson mini-game: each lesson with practice links to a quick Kotoba Quest limited to that lesson.
- Capped game evidence: game answers are saved as supporting evidence and counted in mastery for at most 25% as many answers as your practice and review answers. With no practice or review evidence, none count. Games never create or move review schedules or lesson progress, and are excluded from weakness and error analysis. Skill explanations state how many game answers counted.
- Round answers are sealed (AES-256-GCM) so the browser cannot read or forge what counts as correct.
- Migration `0004_game_evidence`: adds `game` to the `response_source` enum (no new tables).
- Tests for sealing, pool bands, both games and the evidence cap (18), and architecture decision record 0006.

### Changed

- Game Zone is now an available navigation area.

### Known limitations

- Listening Café has no audio yet, and Sentence Atelier needs new authored content; neither is built.
- Game history is stored only as capped evidence; there is no separate game score or leaderboard by design.
- The Simulation Lab is not built yet (App 0.7.0).

## [App 0.5.0] - 2026-12-20

Phase 3, part 2: weakness detection, explainable recommendations, the Learning Intelligence Center and weakness-aware Practice. No database migration: everything is derived from saved answers on read.

### Added

- Progress page (Learning Intelligence Center): recommended next actions with a reason each, strengths, skills needing attention, skills needing polish, retention estimate with confidence, consistency over the last 7 days, evidence coverage, and a plain-language guide to the rules. No opaque scores.
- Weakness signals per skill (low recent accuracy, declining accuracy, repeated misses on one question, overdue reviews, fading retention). The level is "watch" for one accuracy signal and "attention" only when two agree; a single mistake never triggers one, and overdue reviews alone are not a weakness.
- Error taxonomy per question: confusion between two items, memory lapse, knowledge gap, possibly careless, and "Unknown / not enough evidence". A label appears only when a rule finds supporting evidence; guesses are marked uncertain.
- Difficulty rule that changes which questions are chosen, never how they are marked: extra support (recognition questions first, more repeats) after repeated misses, challenge (recall first) only with enough evidence and proficiency, otherwise standard.
- Practice page: a deterministic session of 10 built from lessons you have started. It favours due and weak items, avoids repeating an item, caps one question kind at 60%, adds a little mixed retrieval from strong skills, and shows why each question was chosen.
- Rule-based recommendations: due reviews, weak skills, prerequisite gaps, continuing a lesson, the next lesson, and polishing proficient skills, each with a plain-language reason and a link.
- Home shows the top recommendation with its reason and which skills need attention.
- Tests for the error taxonomy, weakness signals, difficulty rule, selection (determinism, no duplicates, balance, mixed retrieval), recommendations and activity (27), and architecture decision record 0005.

### Changed

- Practice and Progress are now available navigation areas.
- Home copy no longer says recommendations are not built.

### Known limitations

- Days are grouped in Asia/Tokyo time because there is no timezone setting yet.
- The daily study plan is not built; `daily_study_minutes` is still unused.
- Thresholds are conservative defaults awaiting real use. All content is still Provisional.
## [App 0.4.0] - 2026-12-19

Phase 3, part 1: spaced review and the first mastery model. Recommendations and the Learning Intelligence Center follow in 0.5.0.

### Added

- Spaced review: an SM-2-inspired scheduler (pure code, all numbers in one config) with a due queue, forgotten-item handling (relearn in 10 minutes, lapse count, "often forgotten" flag), and a "Review anyway" mode.
- Review page with queue counts, next due time, reviews in the last 24 hours, and a per-skill summary.
- Optional Hard / Good / Easy rating after a correct review answer, which tunes the next gap. The schedule is recomputed from the state before the answer, so rating twice cannot compound.
- Questions join the review queue when first answered in a lesson. Practice only introduces a question or graduates it from its first step; after that only review moves the interval, so cramming cannot inflate it.
- Evidence aggregation and a conservative mastery model with separate statuses (No evidence, Practising, Proficient, Mastered), a confidence level, and a retention estimate. Mastered needs enough answers, high recent accuracy, and a correct review at least 20 hours after the first correct answer. Experimental content cannot confer mastery.
- The competency map shows each status with a plain-language reason and what is still missing.
- "Suggested after" lesson guidance now treats Proficient or Mastered skills as met (still never a lock).
- Home shows how many reviews are due and the next due time.
- Migration `0003_review_and_mastery`: `review_item`, `review_log` (item-level history for tuning), and a `source` column on `question_response`.
- Tests for the scheduler and mastery model (19) and an architecture decision record, 0004.

### Changed

- Review is now an available navigation area.

## [App 0.3.0] - 2026-12-19

Phase 2: the core learning loop. You can practise, get explained feedback, and have your activity saved. There is no mastery score yet.

### Added

- Multiple-choice practice on every beginner lesson, generated deterministically from the curriculum (sound, character and meaning questions) with no AI at runtime.
- Server-side answer evaluation: the browser never receives the answer and cannot choose what counts as correct.
- Explained feedback with retry; every attempt is saved.
- Saved lesson progress (not started, in progress, completed) with an explicit "Mark lesson complete" and "Reopen lesson".
- Migration `0002_learning_loop`: `lesson_progress`, `question_response` and `competency_evidence`.
- Per-competency evidence counts on the competency map, labelled as raw counts and not mastery.
- Home shows the next lesson you have not completed and how many are complete.
- Tests for question generation (uniqueness, determinism, no answer leakage, kana you have not met are never options) and answer evaluation.
- Architecture decision record 0003.

### Changed

- Lesson pages no longer say that nothing is recorded; they separate completion from mastery.
- Reading focus is described as saved but not yet used by lessons.

## [App 0.2.0] - 2026-12-19

Phase 1: curriculum foundation and a small beginner path. Learning is read-only: there are no exercises and no saved progress yet.

### Added

- Curriculum hierarchy (stage, module, unit, lesson, learning item) with stable content IDs, defined as typed, validated files in `src/content/curriculum`.
- Competency model with prerequisites, a cycle check, and a prerequisites-first ordering.
- Lesson availability that suggests earlier lessons with a plain-language reason and never locks a lesson.
- Content governance: every item carries a status (Verified, Reviewed practice, Provisional, Experimental), version, author, reviewer and references. A validator rejects "Verified" content without a reviewer and a reference.
- Beginner path of four lessons: hiragana vowels, hiragana K-row, first words, and one SSW hygiene phrase. All of it is provisional (AI draft, not yet reviewed by a person) and no references are recorded.
- Learn pages: `/learn`, `/learn/[lessonId]`, `/learn/competencies` and `/references`, honoring the furigana and romaji settings.
- Migration `0001_curriculum_foundation` and a generated, idempotent seed (`npm run content:seed`) that mirrors content into Postgres, with a test that fails if the seed file is out of date.
- Tests for graph logic, availability, romaji cross-checking, catalog validation and seed freshness.
- Architecture decision record 0002 (content in code, mirrored to the database).

### Changed

- Learn is now an available navigation area; a Content & references item was added.
- Home links to the first lesson and still states that no progress tracking exists.
- Settings copy: furigana and romaji now apply in lessons; reading focus still waits for exercises.
- Settings are cached per request.

## [App 0.1.0] - 2026-12-18

Phase 0: product and technical foundation. This release contains no learning content yet.

### Added

- Private Next.js 16 application shell (App Router, TypeScript strict mode, Tailwind CSS v4) with a `src/` layout and a modular-monolith structure.
- "Soft Japanese Learning Studio" design tokens: warm light theme, warm dark theme, and a follow-my-device theme, with Japanese-ready system font stacks and no third-party font requests.
- Owner-only access using Neon Auth (Managed Better Auth): sign-in, sign-out, and change password. Public sign-up is closed.
- Single-owner enforcement in three layers: the sign-in email must match `OWNER_EMAIL`, access binds to one `owner_profile` row, and the database refuses a second owner row.
- Auth route guard that refuses registration, social, magic-link, OTP, phone, organization, and admin routes at the application boundary.
- Settings page with Japanese display preferences (furigana, romaji, text size), theme, reading focus, and a configurable daily study target, all saved to Postgres.
- Route map with eight primary areas. Areas that are not built yet appear as disabled "Planned" items with their phase, never as dead links.
- Home foundation view that states plainly that no learning data exists yet.
- About & Changelog page showing versions, a data and privacy summary, and this release history.
- Drizzle ORM schema and the first migration `0000_phase0_owner_and_settings` (tables `owner_profile` and `user_settings`).
- Unit tests for the owner rule, auth route guard, settings validation, route map integrity, and changelog and version discipline.
- GitHub Actions CI running lint, type check, tests, and a production build.
- Documentation: architecture decision record, route map, data model and migration plan, operations guide, contribution and versioning policy, and pull request and issue templates.

### Changed

- Replaced the create-next-app template with the SNS application.
- Renamed the package to `sns` and raised `@types/node` to 22 to match the Node 22 toolchain.

### Security

- Security headers on every response and `noindex` metadata, because this is a private application.
- Registration disabled in Neon Auth and refused again by the application.
- Known limitation: sign-in rate limiting relies on the Neon Auth service. SNS adds no limiter of its own yet, and this has not been independently verified.
- Known limitation: there is no forgot-password page yet. Password recovery currently needs the Neon Console.
- Known limitation: the shared Google sign-in provider is still configured in Neon Auth. It is blocked by the application and cannot reach private data because access requires the owner email.

## [Spec 2.0.0] - 2026-12-18

Specification baseline. This does not imply that every planned application feature has been implemented.

### Added

- SNS Master AI Generation Specification v2.0.
- Product-facing GitHub-style README.
- Mandatory changelog, Conventional Commits, versioning, and PR and branch discipline.
- Progressive Japanese learning journey with integrated SSW Food Manufacturing exposure.
- Game Zone philosophy, game families, and capped practice-evidence policy.
- Deterministic Adaptive Intelligence requirements without runtime generative AI or ML dependencies.
- Learning Studio, Practice Center, Review Center, Simulation Lab, Exam Center, and Learning Intelligence Center definitions.
- Content provenance and status model: Verified, Reviewed Practice, Provisional, and Experimental.
- Soft Japanese Learning Studio visual direction.
- Initial technical stack evaluation and alternative local-first direction.
- Privacy, quality assurance, acceptance criteria, and phased implementation roadmap.

### Changed

- Clarified SNS as a private, single-owner personal learning application rather than a public SaaS product.
- Reframed SSW as a gradual practical application and specialization within one connected Japanese-learning journey.
- Separated lesson completion, practice evidence, game evidence, mastery, retention, and exam readiness.
