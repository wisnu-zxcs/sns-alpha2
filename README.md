# Specified Nihon-go Skills (SNS)

> **Learn Seriously. Play Freely. Progress Intelligently.**

SNS is a personal Japanese-learning studio designed to take a learner from the very foundations of Japanese toward practical communication, then gradually connect that language ability with the **Specified Skilled Worker (SSW) — Food Manufacturing** field.

It brings structured lessons, deliberate practice, spaced review, contextual simulations, optional learning games, and evidence-based progress into one connected journey.

<sub>Personal learning project · Private by design · No runtime generative-AI dependency</sub>

---

## What is SNS?

Learning Japanese is more than memorizing vocabulary or finishing grammar chapters. It means building skills that remain usable: understanding what you hear, reading with context, forming accurate sentences, and responding appropriately in real situations.

The journey begins with foundational Japanese, even if the learner is starting from zero. As ability grows, practical Food Manufacturing vocabulary, workplace expressions, hygiene, safety, production, and quality contexts are introduced progressively.

Japanese remains the foundation throughout. SSW is integrated as a meaningful application and specialization, not bolted on as a disconnected course at the end.

## The learning experience

### Learn Seriously

A structured Learning Studio built around a progressive curriculum and competency development.

- Start from absolute beginner foundations.
- Build kana, vocabulary, kanji, grammar, listening, reading, and communication.
- Distinguish lesson completion from demonstrated mastery.
- Revisit knowledge through scheduled review.

### Play Freely

A dedicated Game Zone makes practice more playful: **Kotoba Quest**, **Sentence Atelier**, **Listening Café**, **Nihongo Detective**, **Shokuhin Factory**, and **Nihongo Adventure**.

Games are optional. They can reinforce learning and contribute limited supporting evidence, but they never gate essential curriculum progress or replace formal assessment.

### Progress Intelligently

SNS uses transparent, rule-based adaptive learning, not a paid AI chatbot. It uses your learning history to find competencies that need attention, schedule reviews, adjust difficulty, and suggest a practical next step. Recommendations explain why they appear. A game streak or a completed lesson is never treated as proof of mastery.

---

## One connected learning journey

1. **Japanese Foundations**: absolute beginner foundations and pre-N5 skills.
2. **Elementary Japanese**: core elementary language development.
3. **Practical Japanese Expansion**: stronger everyday Japanese and early workplace familiarity.
4. **Integrated Japanese & SSW Development**: practical communication and progressively deeper Food Manufacturing contexts.
5. **Professional & Examination Preparation**: consolidation, specialization, and structured exam practice.

These are internal learning stages, not official JLPT/JFT certifications.

## What makes SNS different?

- **A gradual bridge to practical use:** SSW Food Manufacturing is introduced in step with Japanese ability.
- **Mastery over checkmarks:** exposure, practice, proficiency, mastery, and retention are different things.
- **Games without pressure:** playful practice is available when wanted, never mandatory.
- **No paid AI at runtime:** adaptation uses deterministic rules, scheduling, and performance statistics.
- **Private by default:** one learner, no public profiles, social feeds, or leaderboards.
- **Content with provenance:** learning material carries a clear review status.
- **Comfortable by design:** a warm Japanese-inspired identity for focused, long-term use.

## Technology

- **Next.js 16 (App Router) + TypeScript** (strict)
- **Neon Postgres** with **Drizzle ORM**
- **Neon Auth** (Managed Better Auth) for owner-only sign-in
- **Tailwind CSS v4** with SNS design tokens
- **Vitest** for tests, **GitHub Actions** for CI, **Vercel** for deployment

Why these choices, and where they differ from the specification, is recorded in [`docs/decisions/0001-stack-and-foundation.md`](./docs/decisions/0001-stack-and-foundation.md).

## Roadmap

Roadmap boxes are ticked only when a capability is genuinely implemented and tested.

- [x] **Foundation**: private app shell, design system, initial data model, owner-only access, version control
- [x] **Curriculum**: competency map, content structure, and beginner learning path
- [x] **Core learning loop**: lessons, exercises, saved progress, and evidence
- [x] **Review & intelligence**: spaced repetition and mastery (0.4.0); weakness detection, explainable recommendations, the Learning Intelligence Center and weakness-aware Practice (0.5.0)
- [ ] **Games & simulations**: optional Game Zone (Kotoba Quest and Nihongo Detective, capped evidence, done in 0.6.0); deterministic scenario engine (next)
- [ ] **Exam Center**: structured practice exams and readiness insights
- [ ] **SSW integration**: progressive Food Manufacturing language and domain learning
- [ ] **Daily experience**: study planner, accessibility, responsive polish, and data backup
- [ ] **PWA & offline**: installability and carefully scoped offline learning

## Project status

<sub>App 0.6.0 · Phase 4 Game Zone · Specification 2.0.0 · 20 December 2026</sub>

The application shell, owner-only sign-in, settings, database foundation, a small beginner path, multiple-choice practice, and saved progress and evidence work. **All content is an AI draft that a person has not reviewed (Provisional)**, and mastery, review scheduling and recommendations come only from your saved answers by fixed rules, with no AI at runtime. A daily study plan is not built yet. The roadmap describes intended work, not features that already exist.

## Getting started

Requires Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev
```

Useful commands: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run db:generate`, `npm run content:seed`. Environment variables, migrations, and backup are covered in [`docs/operations.md`](./docs/operations.md).

## Latest Updates

### App 0.6.0 — 2026-12-20

- Game Zone: Kotoba Quest and Nihongo Detective, with Familiar, Challenge and Mastery Challenge bands and a lesson mini-game.
- Game answers are capped, visible supporting evidence; they never move review schedules or lesson progress.
- Migration `0004_game_evidence`.

### App 0.5.0 — 2026-12-20

- Progress page (Learning Intelligence Center) with explained recommendations, weakness signals and an error taxonomy that says "Unknown / not enough evidence" when it is.
- Weakness-aware Practice with visible reasons, difficulty that changes question choice only, and no repeats.
- No migration.

### App 0.4.0 — 2026-12-19

- Spaced review queue with an SM-2-inspired scheduler and optional Hard/Good/Easy rating.
- Conservative mastery model: statuses, confidence, and a retention estimate, each with a stated reason.
- Migration `0003_review_and_mastery`.

### App 0.3.0 — 2026-12-19

- Multiple-choice practice with explained feedback and retry, evaluated on the server.
- Saved lesson progress and per-answer evidence; completion is kept separate from mastery.
- Migration `0002_learning_loop`.

### App 0.2.0 — 2026-12-19

- Curriculum hierarchy, competency map with prerequisites, and a four-lesson beginner path (read-only).
- Content status labels (Verified, Reviewed practice, Provisional, Experimental); current content is all Provisional.
- Migration `0001_curriculum_foundation` with an idempotent content seed.

### App 0.1.0 — 2026-12-18

- Private application shell with the SNS design system (light, dark, and follow-device themes).
- Owner-only sign-in with Neon Auth; public sign-up closed.
- Settings for Japanese display, comfort, and study pacing, saved to Postgres.
- Honest "Planned" navigation: unbuilt areas are never dead links.
- First database migration, tests, CI, and architecture documentation.

See **[CHANGELOG.md](./CHANGELOG.md)** for the complete release history.

## Documentation

- **[SNS Master AI Generation Specification v2.0](./SNS%20Master%20AI%20Generation%20Specification%20v2.0.md)**: the complete product, UX, architecture, and AI-builder implementation brief.
- **[CHANGELOG.md](./CHANGELOG.md)**: chronological project changes and release notes.
- **[CONTRIBUTING.md](./CONTRIBUTING.md)**: branches, commits, versioning, and pull request rules.
- **[docs/](./docs)**: architecture decisions, route map, data model, and operations.

## Guiding principle

SNS should be rigorous about learning without making learning feel punishing. It should be playful without confusing entertainment with mastery, adaptive without pretending to be AI, and ambitious without losing sight of the learner's everyday experience.

**Learn Seriously. Play Freely. Progress Intelligently.**
