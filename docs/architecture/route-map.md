# Route map

Source of truth in code: `src/modules/navigation/routes.ts`. A test fails if an `available` item has no real page or a `planned` item has a link.

## Implemented (App 0.2.0)

| Route | Access | Purpose |
| --- | --- | --- |
| `/auth/sign-in` | Public | Owner sign-in. No sign-up. |
| `/api/auth/[...path]` | Public, filtered | Proxy to Neon Auth. Registration and alternative sign-in routes return 403. |
| `/` | Owner | Home / dashboard foundation |
| `/settings` | Owner | Display, comfort, pacing, change password |
| `/about` | Owner | Version, data and privacy, changelog |
| `/learn` | Owner | Curriculum tree with status and availability |
| `/learn/[lessonId]` | Owner | One lesson (slug maps to `lesson.<slug>`) |
| `/learn/competencies` | Owner | Competency map with prerequisites |
| `/references` | Owner | Content release, status meanings, references |
| `/review` | Owner | Review queue, due and "review anyway" sessions, per-skill summary |
| `/practice` | Owner | Weakness-aware mixed session with a reason per question |
| `/games` | Owner | Game Zone hub, bands, and how games count as evidence |
| `/games/kotoba-quest` | Owner | Match game (`?band=`, optional `&lesson=`) |
| `/games/nihongo-detective` | Owner | Spot-the-mistake game (`?band=`) |
| `/progress` | Owner | Learning Intelligence Center: recommendations, strengths, weaknesses, retention, consistency, coverage |

## Planned

| Area | Label | Phase | Notes |
| --- | --- | --- | --- |
| Learn (exercises) | 学習 | 2 | Learning Studio, exercises, saved progress |
| Simulate | シミュレーション | 4 | Deterministic branching scenarios |
| Exams | 試験 | 5 | Blueprints, timed attempts, readiness with coverage |

Japanese labels are interface text, not verified curriculum content.

## Rules

1. No dead links. Unbuilt areas are disabled and show their phase.
2. Every private route calls `requireOwner()` on the server.
3. Private pages are `force-dynamic`; learning progress is never cached across users or deployments.
