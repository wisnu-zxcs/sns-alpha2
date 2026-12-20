# Data model and migration plan

The specification (section 9.1) lists about 35 conceptual entities. SNS builds them **incrementally**, each in the phase that first needs it, so there are no speculative tables. Every schema change is a committed Drizzle migration.

## Conventions

- Primary keys are UUIDs (`gen_random_uuid()`). Content that must be referenced stably (competencies, lessons, questions) also carries a stable text ID such as `comp.kana.hiragana-a-row`.
- Timestamps are `timestamptz`, stored in UTC.
- Foreign keys everywhere. Indexes for due reviews, competency history, and recent attempts when those tables arrive.
- Attempt tables store a snapshot of the content version they were answered against. Questions are never edited destructively once attempted; they are versioned.
- Progress is recalculable from evidence events where practical.
- JSON only for genuinely variable payloads (branching scenario definitions, versioned question configuration).
- Schema in `src/db/schema/`, migrations in `src/db/migrations/`.

## Phase plan

| Phase | Migration (planned name) | Tables |
| --- | --- | --- |
| 0 ✅ | `0000_phase0_owner_and_settings` | `owner_profile`, `user_settings` |
| 1 ✅ | `0001_curriculum_foundation` | `learning_stage`, `curriculum_module`, `unit`, `lesson`, `learning_item`, `competency`, `competency_prerequisite`, `content_competency`, `content_reference`, `content_release` |
| 2 ✅ | `0002_learning_loop` | `lesson_progress`, `question_response`, `competency_evidence` (questions are generated from content, so no question tables; see ADR 0003) |
| 3 ✅ | `0003_review_and_mastery` | `review_item`, `review_log`, `question_response.source` (mastery is computed from evidence, not stored; snapshots, recommendations and study plans arrive in 0.5.0) |
| 4a ✅ | `0004_game_evidence` | `response_source` gains `game` (games reuse `question_response`; no game tables, see ADR 0006) |
| 4b | `0005_simulations` (planned) | simulation attempts and evidence |
| 5 | `0006_exams` (planned) | `exam_blueprint`, `exam_attempt`, `exam_response` |

Curriculum content (lessons, questions, scenarios) is developer-managed and loaded by repeatable, non-destructive seed scripts. Seeding never touches learning history.

## Phase 3 (part 2): no new tables

Weakness signals, error types, difficulty decisions, recommendations, activity and coverage are derived on read from `question_response`, `competency_evidence`, `review_item` and `lesson_progress`. Nothing is stored, so they cannot drift from the evidence. If a later phase needs history of these insights (trends over months), a snapshot table can be added then.

## Implemented in Phase 3 (part 1)

- `review_item`: the current schedule for one question per owner (ease, interval, repetitions, lapses, due time). Primary key is owner plus question ID.
- `review_log`: one row per review answer with the schedule before and after, the grade, whether the learner chose a confidence rating, and whether the answer changed the schedule. This is the item-level history that lets the algorithm be tuned or replaced.
- `question_response.source` (`practice` or `review`): lets the mastery model weigh review separately.
- Mastery is derived on read from `competency_evidence` joined to responses, by a pure model, so changing thresholds never needs a data migration.

## Implemented in Phase 2

Learner history. Completion and evidence are separate on purpose; neither claims mastery.

- `lesson_progress`: one row per owner and lesson, `in_progress` or `completed` (a CHECK requires `completed_at` when completed).
- `question_response`: one immutable row per submitted answer with question ID (`<itemId>#<kind>`), selected item, correctness and attempt number.
- `competency_evidence`: one row per competency the answered item develops, linked to its response.
- All three reference the owner (cascade) and content IDs (restrict), so content cannot be removed while history refers to it.

## Implemented in Phase 1

Content is the source of truth in `src/content/curriculum` (see ADR 0002). These tables mirror it so later learner evidence can use real foreign keys. IDs are stable text IDs (`lesson.hira-vowels`).

- `content_release`, `content_reference`: release notes and sources (no references recorded yet).
- `competency`, `competency_prerequisite`: skills and their prerequisite edges (a competency cannot require itself).
- `learning_stage` → `curriculum_module` → `unit` → `lesson` → `learning_item`, each ordered by `position`.
- `content_competency`: which competencies a lesson or item develops.
- Every governed table has status, version, reference IDs, author, reviewer and dates. A CHECK constraint makes `verified` impossible without a reviewer and at least one reference.
- Enums: `content_status`, `competency_group`, `ssw_level`, `learning_item_kind`, `assessment_method`, `content_type`.

## Implemented in Phase 0

### `owner_profile`

One row for the one owner.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | uuid PK | |
| `auth_user_id` | text, unique | Neon Auth user id |
| `email` | text | |
| `display_name` | text null | |
| `is_singleton` | boolean, unique, default true | With the check below, makes a second owner row impossible |
| `created_at`, `updated_at` | timestamptz | |

Constraint `owner_profile_singleton_chk`: `is_singleton = true`.

### `user_settings`

| Column | Type | Default |
| --- | --- | --- |
| `id` | uuid PK | |
| `owner_id` | uuid, unique, FK → `owner_profile` (cascade) | |
| `show_furigana` | boolean | true |
| `show_romaji` | boolean | true |
| `jp_text_size` | enum `small, medium, large` | medium |
| `theme` | enum `system, light, dark` | system |
| `reading_focus` | boolean | false |
| `daily_study_minutes` | integer, check 5–480 | 30 |
| `created_at`, `updated_at` | timestamptz | |

### Neon Auth schema

Users and sessions live in the `neon_auth` schema, managed by Neon. SNS does not migrate or write to it. The only link is `owner_profile.auth_user_id`.

## Migration safety

1. Generate with `npm run db:generate`, then read the SQL.
2. Apply to the development branch first, verify, then production.
3. Take a snapshot or confirm point-in-time restore coverage before any destructive change.
4. Never edit an applied migration.
