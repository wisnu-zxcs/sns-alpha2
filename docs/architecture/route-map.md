# Route map

Source of truth in code: `src/modules/navigation/routes.ts`. A test fails if an `available` item has no real page or a `planned` item has a link.

## Implemented (App 0.1.0)

| Route | Access | Purpose |
| --- | --- | --- |
| `/auth/sign-in` | Public | Owner sign-in. No sign-up. |
| `/api/auth/[...path]` | Public, filtered | Proxy to Neon Auth. Registration and alternative sign-in routes return 403. |
| `/` | Owner | Home / dashboard foundation |
| `/settings` | Owner | Display, comfort, pacing, change password |
| `/about` | Owner | Version, data and privacy, changelog |

## Planned

| Area | Label | Phase | Notes |
| --- | --- | --- | --- |
| Learn | 学習 | 1–2 | Stage → module → unit → lesson navigation, then the Learning Studio |
| Practice | 練習 | 3 | Balanced, weakness-aware deliberate practice |
| Review | 復習 | 3 | SM-2-inspired scheduler, due queue |
| Simulate | シミュレーション | 4 | Deterministic branching scenarios |
| Game Zone | ゲーム | 4 | Optional; never gates progress |
| Exams | 試験 | 5 | Blueprints, timed attempts, readiness with coverage |
| Progress | 進捗 | 3 | Explainable strengths, weaknesses, recommendations |
| References | | 1 | Source attribution and content status |

Japanese labels are interface text, not verified curriculum content.

## Rules

1. No dead links. Unbuilt areas are disabled and show their phase.
2. Every private route calls `requireOwner()` on the server.
3. Private pages are `force-dynamic`; learning progress is never cached across users or deployments.
