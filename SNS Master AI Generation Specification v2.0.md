# SNS Master AI Generation Specification v2.0

> **Project:** Specified Nihon-go Skills (SNS)\
> **Document type:** Master product, UX, architecture, and
> implementation-generation specification\
> **Version:** 2.0.0\
> **Status:** Approved product direction; implementation decisions may
> be refined with documented rationale\
> **Last updated:** 2026-12-18\
> **Primary audience:** AI app builders and coding agents (Emergent,
> Claude, or equivalent)

------------------------------------------------------------------------

## 0. Instructions to the AI Builder

Build **Specified Nihon-go Skills (SNS)** as a polished, private,
single-owner Japanese-learning application. Treat this document as the
source of truth for product intent and acceptance criteria.

Do not interpret SNS as a public SaaS, social network, marketplace,
multi-tenant learning platform, or generic language-learning clone. The
product is intended for one person's long-term learning journey. Design
the architecture cleanly enough to extend later, but do not build
speculative multi-user, organization, billing, social, or admin
features.

### Required working behavior

1.  Read this entire specification before implementing.
2.  Start by producing a concise implementation plan, proposed route
    map, data model, and phased delivery plan. Identify ambiguities
    instead of silently inventing product behavior.
3.  Build a coherent, usable application---not merely a static dashboard
    or a collection of attractive mock screens.
4.  Use realistic, internally consistent sample content only where
    production-verified content is not yet available. Clearly label
    sample/demo content and never present it as verified curriculum.
5.  Keep curriculum content, learning logic, UI, persistence, and
    assessment logic separated.
6.  Implement the core learning loop end-to-end before expanding into
    secondary features.
7.  Do not introduce paid AI APIs, runtime generative AI, vector
    databases, or ML services as dependencies.
8.  Do not invent JLPT/JFT official questions, official pass thresholds,
    or claims of guaranteed exam readiness.
9.  Do not fabricate citations, source attributions, content
    verification, or completion states.
10. Maintain a visible, chronological changelog and repository-level
    version-control discipline from the first implementation commit.

### Definition of a successful build

A successful SNS build allows its owner to: - follow a progressive
Japanese-learning path from absolute beginner toward more advanced
ability; - encounter SSW Food Manufacturing gradually as a practical
application of Japanese; - study, practise, review, simulate, and take
structured mock assessments; - use Japanese-focused games without being
forced to play them; - see transparent evidence of strengths,
weaknesses, retention, and next recommended actions; - continue learning
without runtime AI or paid generative-AI APIs; - use a warm,
comfortable, Japanese-inspired interface for long sessions; - understand
what is verified, what is practice material, and what is still
provisional.

------------------------------------------------------------------------

## 1. Product Identity

### 1.1 Name

**Specified Nihon-go Skills**\
**Abbreviation:** SNS

Use the full name in formal product identity areas and SNS in compact
navigation, app metadata, and repeated references.

### 1.2 Product statement

SNS is a personal, progressive Japanese-learning studio that develops
foundational Japanese into practical communication and, step by step,
the language and domain knowledge needed for the Specified Skilled
Worker (SSW) Food Manufacturing field.

It combines structured learning, deliberate practice, spaced review,
contextual simulations, playful reinforcement, and evidence-based
assessment in one connected journey.

### 1.3 Product promise

**Learn Seriously. Play Freely. Progress Intelligently.**

-   **Learn Seriously:** a structured curriculum, reviewed learning
    material, deliberate practice, and meaningful assessment.
-   **Play Freely:** optional games that make reinforcement enjoyable
    without creating progression pressure.
-   **Progress Intelligently:** transparent, deterministic adaptation
    that uses the learner's own performance evidence to suggest what to
    study next.

### 1.4 Product principles

1.  **Japanese first, SSW progressively integrated.** Japanese is the
    foundation; SSW Food Manufacturing gives the language a practical
    context and gradually adds domain knowledge.
2.  **One connected journey.** Do not create a disconnected "Japanese
    course" and "SSW course" that feel like unrelated products.
3.  **Mastery over completion.** Opening a lesson or finishing a unit is
    not proof of mastery.
4.  **Evidence over gamification.** Progress claims must be supported by
    assessment and review evidence.
5.  **Games are optional.** Games may reinforce learning, but no
    curriculum, exam, or essential feature may require game
    participation.
6.  **No runtime AI dependency.** The learning experience must function
    without a generative AI API or paid AI service.
7.  **Transparent adaptation.** Explain why an activity, review, or
    recommendation is being suggested.
8.  **Comfortable long-term use.** Readability, pacing, and low
    cognitive fatigue matter more than visual novelty.
9.  **Private by default.** No public profiles, community feeds,
    leaderboards, or public user discovery.
10. **Content integrity.** Distinguish verified, reviewed, provisional,
    and experimental material.

------------------------------------------------------------------------

## 2. Audience, Scope, and Non-Goals

### 2.1 Primary learner

One self-directed learner who: - may begin at absolute beginner level; -
wants a clear path through foundational and increasingly advanced
Japanese; - intends to develop Japanese for real-world use; - wants to
prepare for relevant JLPT and/or JFT-Basic assessment where
appropriate; - wants to develop SSW Food Manufacturing language and
domain familiarity; - benefits from structured routines, measurable
progress, and engaging practice.

Do not assume the learner already knows hiragana, katakana, kanji,
grammar terminology, or workplace vocabulary.

### 2.2 In scope

-   Private personal dashboard and learning profile.
-   Progressive curriculum and competency map.
-   Japanese foundations through advanced staged content.
-   Gradually integrated SSW Food Manufacturing content.
-   Lessons, explanations, examples, exercises, review, and assessments.
-   Vocabulary, kana, kanji, grammar, reading, listening, and practical
    communication.
-   Contextual workplace language and SSW domain learning.
-   Optional Game Zone and small lesson-embedded mini-games.
-   Branching dialogue and scenario simulations.
-   JLPT/JFT-oriented practice and mock-exam experiences.
-   Deterministic adaptive learning and analytics.
-   Daily/weekly study planning and fatigue-aware pacing.
-   References, attribution, content status, and content versioning.
-   Personal progress history, settings, and data export/backup.
-   Responsive web experience; installable PWA/offline support may be
    phased.

### 2.3 Explicitly out of scope for initial releases

-   Public registration or open user onboarding.
-   Multi-tenant SaaS, teams, classrooms, teachers, or institutional
    administration.
-   Social feed, messaging, public sharing, public leaderboards, or
    user-generated content.
-   Subscription, payment, advertising, or monetization systems.
-   Runtime chatbot powered by an external LLM.
-   AI-generated lesson content delivered without review.
-   ML model training, model hosting, embeddings, or vector search.
-   User-facing curriculum authoring/CMS workflow.
-   A requirement to complete every game or every lesson before
    progressing.
-   Claims that SNS certification equals an official JLPT/JFT result or
    SSW qualification.

------------------------------------------------------------------------

## 3. Learning Philosophy and Curriculum Journey

### 3.1 Progressive integration

The curriculum must begin with fundamental Japanese and gradually
introduce the SSW Food Manufacturing context. The transition must feel
natural: learners should first acquire language structures, then use
those structures in increasingly realistic workplace contexts.

SSW must not suddenly appear as a separate, advanced subject after the
learner has completed "all Japanese." Introduce small, comprehensible
SSW-related words and concepts early, then expand their complexity in
step with Japanese ability.

Japanese development continues at every stage. SSW content is an
application context and specialization, not a replacement for general
Japanese development.

### 3.2 Suggested learning stages

These are curriculum design bands, not rigid gates or official
equivalencies.

  --------------------------------------------------------------------------
  Stage             Japanese focus       SSW integration   Typical outcome
  ----------------- -------------------- ----------------- -----------------
  1\. Japanese      Pre-N5: sounds,      Gentle exposure   Recognize and use
  Foundations       kana, basic          to familiar       very basic
                    expressions,         objects, food,    Japanese
                    numbers, classroom   cleanliness, and  
                    language, simple     simple workplace  
                    sentence patterns    nouns             

  2\. Elementary    N5-oriented          Simple food,      Understand and
  Japanese          vocabulary, grammar, tools, actions,   produce basic
                    listening, reading,  and hygiene       sentences
                    everyday exchanges   vocabulary in     
                                         short phrases     

  3\. Practical     Consolidate          Familiarization   Understand simple
  Japanese          elementary           with work areas,  instructions and
  Expansion         structures;          instructions,     describe routine
                    introduce N4         routines, and     actions
                    foundations and      basic safety      
                    longer exchanges     language          

  4\. Integrated    N4 development,      Workplace         Use Japanese in
  Japanese & SSW    practical            interactions,     increasingly
  Development       reading/listening,   hygiene           realistic work
                    connected speech,    procedures,       scenarios
                    functional           quality concepts, 
                    communication        production flow,  
                                         and contextual    
                                         terminology       

  5\. Professional  Consolidation,       SSW Food          Demonstrate
  & Examination     accuracy, fluency,   Manufacturing     stronger
  Preparation       comprehension, exam  specialization,   practical
                    strategies           domain concepts,  competence and
                                         scenario          assess exam
                                         practice, and     readiness
                                         targeted revision 
  --------------------------------------------------------------------------

Do not label an entire stage as "N5" or "N4" unless the content has been
mapped and reviewed against the relevant official scope. SNS stage names
are internal learning structure, not official certification.

### 3.3 SSW exposure levels

Progress SSW content through four overlapping levels:

1.  **Introduction:** recognize a small number of concrete words and
    simple concepts.
2.  **Familiarization:** understand common terms, objects, actions, and
    short instructions.
3.  **Application:** interpret and respond to practical workplace
    situations using increasingly complete Japanese.
4.  **Specialization:** study more detailed Food Manufacturing
    terminology, procedures, quality, safety, and domain concepts.

The learner may study a concept at a suitable level even while another
competency is still developing. Use competency prerequisites rather than
a single global lock.

### 3.4 Example of gradual language-to-workplace progression

A hygiene concept can develop through increasingly demanding Japanese:

-   てを あらいます。
-   手を洗ってください。
-   作業前に必ず手を洗ってください。
-   More advanced explanations of hygiene procedures, conditions, and
    reasons.

The exact examples and progression must be reviewed for linguistic
correctness before being classified as verified curriculum.

### 3.5 Curriculum structure

Use a hierarchy that can support both a guided journey and flexible
competency-based access:

`Learning Stage → Module → Unit → Lesson → Learning Item / Activity`

A lesson may contain: - learning objectives; - prerequisite
competencies; - short explanation; - vocabulary and kanji items; -
grammar point(s); - example sentences; - reading/listening material; -
guided practice; - contextual SSW application where appropriate; - a
short knowledge check; - optional mini-game; - summary and next step; -
references and content-status metadata.

Avoid making every lesson follow an identical template if a different
format better serves the learning objective.

### 3.6 Competency map

Represent learning as a network of competencies, not only a linear list
of completed lessons.

Core Japanese competency groups: - Hiragana and katakana
recognition/production. - Kanji recognition and contextual reading. -
Vocabulary knowledge and usage. - Grammar recognition and application. -
Listening comprehension. - Reading comprehension. - Sentence
construction and written expression. - Functional conversation and
pragmatic appropriateness. - Workplace instruction comprehension.

SSW Food Manufacturing competency groups may include, subject to
reviewed source material: - workplace and production-area vocabulary; -
tools, equipment, ingredients, and product terms; - hygiene and
sanitation; - food safety and contamination prevention; - work
procedures and process flow; - quality control and defect awareness; -
safety instructions and hazard awareness; - reporting, confirmation, and
asking for clarification; - relevant technical/domain knowledge.

Each competency should have: - stable ID and title; - description and
learning objectives; - prerequisite competency IDs; - associated content
IDs; - assessment methods; - evidence requirements; - current estimated
level; - confidence/coverage indicator; - last practiced and last
assessed timestamps.

------------------------------------------------------------------------

## 4. Core Product Areas

### 4.1 Home / Dashboard

The dashboard should answer: - Where am I in the learning journey? -
What should I do next? - What needs review? - Which competency needs
attention? - What progress have I made recently?

Recommended sections: - welcome and current stage; - "Continue learning"
primary action; - today's suggested study plan; - due reviews; - current
focus competency; - recent learning activity; - a restrained progress
snapshot; - shortcut to Game Zone and Exam Center.

Do not turn the dashboard into a wall of charts, badges, or competing
calls to action.

### 4.2 Learning Studio

The serious, structured curriculum environment.

Required capabilities: - stage and module navigation; -
competency-linked lesson discovery; - lesson objectives and prerequisite
explanation; - readable lesson content; - examples with clear Japanese
typography; - furigana and romaji display controls; -
vocabulary/kanji/grammar interactions; - audio playback when audio
assets exist; - guided exercises and checks; - save/resume lesson
state; - completion and mastery shown as different states; - references
and content status.

A learner may revisit completed content at any time. Do not erase
earlier learning evidence when a lesson is repeated.

### 4.3 Practice Center

A focused area for deliberate practice independent of the lesson flow.

Practice types: - vocabulary recall and recognition; - kana and kanji
recognition; - grammar selection and correction; - sentence
construction; - listening comprehension; - reading comprehension; -
translation/meaning selection where pedagogically appropriate; -
workplace instruction interpretation; - mixed competency practice.

Question selection should use a balanced pool and target weak or due
competencies without creating repetitive loops.

### 4.4 Review Center

Implement spaced review inspired by established scheduling approaches
such as SM-2, but keep the algorithm explainable and tunable.

Review requirements: - due queue; - review item history; - recall result
/ difficulty response; - next due date; - missed/forgotten item
handling; - manual review option; - competency-level review summaries.

Do not treat a single successful flashcard response as mastery. Review
evidence is one input to the mastery model.

### 4.5 Game Zone

A separate, relaxed practice and exploration space. Its purpose is to
refresh attention, encourage voluntary repetition, and strengthen
previously introduced material.

Game Zone is not the curriculum's progression gate and must never be
required to unlock essential lessons, assessments, or SSW content.

Suggested game families:

  -----------------------------------------------------------------------
  Game                                Main learning purpose
  ----------------------------------- -----------------------------------
  Kotoba Quest                        Vocabulary, kanji, word
                                      relationships, contextual word
                                      puzzles

  Sentence Atelier                    Sentence building, grammar repair,
                                      syntax and word order

  Listening Café                      Sound recognition, listening
                                      discrimination, short comprehension

  Nihongo Detective                   Context clues, error detection,
                                      interpretation, reading

  Shokuhin Factory                    Food Manufacturing vocabulary,
                                      hygiene, process, quality scenarios

  Nihongo Adventure                   Branching dialogue, role-play,
                                      choices, practical communication
  -----------------------------------------------------------------------

Game difficulty bands: - **Familiar:** recently introduced content; low
pressure. - **Challenge:** content the learner has practised enough to
attempt with moderate challenge. - **Mastery Challenge:** mixed and more
complex content drawn from previously demonstrated competencies.

Adapt game content to the learner's available knowledge. Do not expose
large amounts of unintroduced material without scaffolding.

#### Game evidence policy

Keep evidence categories distinct: - **Formal Evidence:** structured
assessments and mock exams; highest authority for readiness. -
**Structured Practice Evidence:** lesson checks and deliberate
exercises; supports mastery estimation. - **Game Practice Evidence:**
capped supporting evidence for familiarity, recall, and retention. -
**Exploration Evidence:** low-confidence exposure; useful for interest
and discovery, not mastery.

Game results may modestly influence review scheduling and confidence
estimates. Their contribution to mastery must be capped and visible.
Repeatedly grinding an easy game must not manufacture mastery.

### 4.6 Simulation Lab

Create deterministic, pre-authored interactive scenarios---do not depend
on a generative AI chatbot.

Simulation types: - everyday Japanese conversations; - asking for
clarification; - following instructions; - workplace greetings and
reporting; - hygiene and sanitation scenarios; - production and quality
situations; - safety and problem-reporting scenarios.

Use a **Branching Conversation Engine**: - pre-authored dialogue nodes
and response choices; - explicit conditions and transitions; - accepted
answer patterns where text entry is used; - vocabulary/grammar
variants; - required information coverage; - contextual feedback and
explanations; - outcome and competency evidence.

For typed answers, use deterministic validation: normalized text
matching, accepted variants, token/phrase checks, and carefully defined
grammar patterns. Explain when a response is only partially accepted. Do
not pretend this is open-ended natural conversation.

### 4.7 Exam Center

Provide structured, timed and untimed assessment experiences.

Possible exam tracks: - JLPT-oriented practice by target level; -
JFT-Basic-oriented practice where appropriate; - SSW Food Manufacturing
knowledge and scenario assessment; - mixed competency diagnostics.

Requirements: - exam blueprint and scope shown before starting; -
representative sections and question formats; - timer controls only
where appropriate; - clear instructions; - no accidental answer reveal
during a formal attempt; - result breakdown by competency; - review of
incorrect answers after submission; - attempt history and trend; -
readiness estimate with evidence coverage and uncertainty.

Do not copy protected official exam questions without permission.
Clearly label original practice items and distinguish them from official
sample questions or public materials.

**Readiness is an estimate, not a guarantee.** SNS completion does not
guarantee passing an official exam, employment, or SSW qualification.
Keep JLPT, JFT-Basic, and SSW-related readiness dimensions distinct
rather than combining them into one misleading score.

### 4.8 Learning Intelligence Center

Explain the learner's progress in actionable terms: - strengths; -
weaknesses; - competencies needing attention; - competencies needing
polish; - retention trends; - consistency and recent activity; -
evidence coverage; - recommended next actions; - reason behind each
recommendation.

Use plain language. Avoid presenting opaque scores without definitions.

### 4.9 Daily Missions / Study Planner

Provide a suggested plan that can be adjusted: - configurable daily
study target; - a mix of new learning, practice, and review; - optional
listening/reading exposure; - optional game break; - weekly focus; -
rest days and flexible pacing.

A previously considered 120--180 minute target is not a mandatory
default or a requirement. Let the learner configure a realistic
duration. Do not punish rest, missed days, or changes in schedule.

### 4.10 References and Content Information

Provide a simple reference area and inline attribution: - source
title; - author/organization; - URL or publication details where
available; - accessed/reviewed date where relevant; - content items
supported by the source; - licensing/usage notes where known.

This area functions as references, footnotes, and content
provenance---not a user-facing content editor.

------------------------------------------------------------------------

## 5. Deterministic Adaptive Intelligence (No Runtime AI)

### 5.1 Product requirement

SNS must provide intelligent-feeling adaptation without external
generative AI, paid AI APIs, or ML infrastructure.

Use **Deterministic Adaptive Intelligence**: transparent rules, weighted
selection, statistical summaries, and scheduling algorithms. This is
adaptive software, not a trained machine-learning model. Do not market
it as ML or claim it "understands" the learner beyond what its recorded
evidence supports.

### 5.2 Required adaptive capabilities

1.  Difficulty adjustment.
2.  Question selection and balancing.
3.  Spaced repetition.
4.  Weakness detection.
5.  Retention monitoring.
6.  Study-plan prioritization.
7.  Progress analytics.
8.  Exam-readiness estimation.
9.  Rule-based recommendations.
10. Fatigue-aware session pacing.

### 5.3 Suggested algorithm behavior

**Difficulty adjustment** - Track recent accuracy, response time where
meaningful, hint usage, and error type. - Increase difficulty only after
a sufficient evidence window. - Decrease or scaffold difficulty when
repeated failures occur. - Avoid reacting strongly to one isolated
mistake.

**Question selection** - Weight candidates by due-review status,
weakness, recency, competency coverage, and repetition avoidance. -
Include a small amount of mixed retrieval practice. - Enforce exposure
balance so one question type does not dominate.

**Spaced repetition** - Use an SM-2-inspired interval model or a
similarly transparent scheduler. - Store item-level review history and
scheduling parameters. - Allow tuning and future algorithm replacement
without rewriting the UI.

**Weakness detection** - Consider error frequency, recent accuracy,
assessment performance, and repeated error patterns. - Distinguish a
knowledge gap from a memory lapse or misinterpretation when evidence
allows. - Mark uncertain classifications as uncertain rather than
pretending to know the learner's mental state.

**Retention monitoring** - Compare performance across attempts separated
by time. - Use due-review outcomes and elapsed time. - Present retention
as an estimate with confidence/coverage, not a scientific measurement of
memory.

**Study-plan prioritization** - Prioritize overdue reviews, prerequisite
gaps, weak high-importance competencies, and the learner's current
goal. - Respect available study time and avoid unrealistic plans.

**Readiness estimation** - Require representative assessment coverage. -
Weight formal assessment more strongly than practice and games. - Show
evidence coverage and confidence. - Keep readiness by exam track and
competency. - Never invent an official pass probability or threshold.

### 5.4 Explainability

Every recommendation should have a short reason, for example: -
"Listening is suggested because your recent listening accuracy has
fallen." - "This vocabulary set is due for review." - "This lesson is
available because you have met its prerequisite competencies." - "Your
exam readiness estimate is still low-confidence because only two
relevant sections have been assessed."

### 5.5 Error taxonomy

Use a consistent taxonomy where applicable: - Knowledge gap. -
Memory/recall failure. - Misinterpretation. - Application failure. -
Careless or input error. - Time-pressure difficulty. - Unknown /
insufficient evidence.

Do not automatically infer emotional, medical, or psychological
conditions.

### 5.6 Evidence and mastery model

Keep at least these concepts separate: - **Exposure:** the content has
been seen. - **Practice:** the learner has attempted relevant
activities. - **Proficiency estimate:** the system's current
evidence-based estimate. - **Mastery status:** a defined threshold
supported by adequate evidence. - **Retention status:** how well the
competency appears to persist over time.

Lesson completion is a navigation/progress event, not a mastery result.

A competency should not be marked mastered solely from: - opening a
lesson; - watching/listening to content; - a single correct answer; -
repeated easy game attempts; - unreviewed experimental content.

------------------------------------------------------------------------

## 6. Content Quality, Provenance, and Governance

### 6.1 Content status

Every content item must have a status: - **Verified:** reviewed against
reliable references and checked for correctness. - **Reviewed
Practice:** checked for usefulness and correctness, but not designated
as core verified curriculum. - **Provisional:** incomplete or awaiting
review; must be visibly identified. - **Experimental:** exploratory
material; cannot determine formal mastery or exam readiness.

Do not label generated sample data as verified.

### 6.2 Content metadata

At minimum, support: - stable content ID; - title; - content type; -
language/level tags; - competency IDs; - prerequisites; - SSW topic tags
where relevant; - status; - version; - source/reference IDs; -
author/reviewer fields where available; - created/updated timestamps.

### 6.3 Content pipeline

Content is preloaded and developer-managed. There is no requirement for
an end-user CMS.

Recommended pipeline: 1. Draft content offline. 2. Check Japanese
language accuracy and pedagogical fit. 3. Verify domain-specific SSW
claims against authoritative material. 4. Check licensing and
attribution. 5. Assign competencies and prerequisites. 6. Mark status
and version. 7. Add tests for question keys, accepted answers, and
branching logic. 8. Publish through a reviewed content release.

AI tools may help draft content outside the running application, but a
human review and verification process is required before content is
marked verified.

### 6.4 Japanese content presentation

Support: - hiragana and katakana; - kanji with optional furigana; -
romaji toggle, especially for early stages; - Japanese-first instruction
that increases gradually; - adjustable Japanese text size; - clear
translations and usage notes; - audio assets with transcripts where
available; - examples with natural context.

Do not make romaji the permanent default for advanced learners. Let the
learner control display preferences.

------------------------------------------------------------------------

## 7. UI/UX and Visual Direction

### 7.1 Design concept

**Soft Japanese Learning Studio --- 和モダン (Wa-Modern) × Contemporary
Learning Experience**

The interface should feel warm, creative, calm, and welcoming, while
preserving the discipline and clarity of a serious learning product.

Avoid: - overly kawaii styling; - anime-heavy visual language; -
excessive pink; - cluttered dashboards; - constant animation; - gamified
noise in the Learning Studio; - low-contrast text or decorative
typography that harms Japanese readability.

### 7.2 Suggested color tokens

These are starting tokens, not rigid brand law. Verify contrast in
actual components.

  Token    Suggested value   Intended use
  -------- ----------------- ----------------------------
  Washi    `#F7F3EA`         Main warm background
  Sand     `#E8DFCE`         Secondary surfaces
  Aizome   `#526B83`         Primary action / calm blue
  Beni     `#C96F59`         Warm accent
  Matcha   `#9EAD91`         Positive/supporting accent
  Kinako   `#E9C98C`         Highlight
  Sakura   `#D9A9A3`         Gentle accent
  Sumi     `#333D42`         Main text

Use semantic tokens for success, warning, error, and information. Do not
rely on color alone to communicate state.

### 7.3 Two visual modes, one design system

**Learning Studio** - calm, editorial, focused; - generous whitespace
and readable content width; - clear hierarchy and progress indicators; -
restrained decoration.

**Game Zone** - more colorful and playful; - small illustrations,
friendly feedback, and gentle rewards; - stronger sense of
exploration; - still readable and consistent with SNS identity.

Share design tokens, typography, spacing, icons, and core components
across both.

### 7.4 UX accessibility and comfort

Include: - responsive desktop/tablet/mobile layouts; -
keyboard-accessible controls; - visible focus states; - semantic
headings and labels; - accessible contrast; - reduced-motion
preference; - adjustable text size; - furigana and romaji controls; -
reading-focus / distraction-reduced mode; - optional warm/dark reading
themes; - clear audio controls and transcripts; - pause/resume for
longer sessions; - no penalty for taking breaks.

Use motion sparingly and only to support feedback, transitions, or
orientation.

------------------------------------------------------------------------

## 8. Technical Stack Evaluation and Recommendation

### 8.1 Recommended default stack

The proposed stack is suitable for SNS, particularly if the owner wants
a hosted private app with cross-device access and a managed PostgreSQL
database.

  ----------------------------------------------------------------------------
  Layer                   Recommendation               Rationale
  ----------------------- ---------------------------- -----------------------
  Framework               Next.js App Router           Strong integrated React
                                                       application model;
                                                       supports server/client
                                                       composition and route
                                                       handlers

  Language                TypeScript                   Safer domain models and
                                                       maintainable learning
                                                       logic

  Database                Neon Postgres                Managed PostgreSQL
                                                       suitable for relational
                                                       learning data and
                                                       hosted deployment

  Data access             Drizzle ORM +                Typed
                          `@neondatabase/serverless`   schema/migrations;
                          or compatible PostgreSQL     choose driver/transport
                          driver                       according to runtime
                                                       and transaction needs

  Styling                 Tailwind CSS                 Fast consistent styling
                                                       and design tokens

  Components              shadcn/ui, selectively       Rapid accessible
                                                       component foundation
                                                       with ownership of
                                                       copied component code

  Deployment              Vercel                       Convenient Next.js
                                                       deployment and preview
                                                       workflow

  Validation              Zod or equivalent            Validate inputs and
                                                       content boundaries

  Testing                 Vitest + React Testing       Unit, component, and
                          Library + Playwright         end-to-end confidence

  Version control         Git + GitHub private         Change history, issues,
                          repository                   PRs, releases, and
                                                       backup
  ----------------------------------------------------------------------------

Do not add every library by default. Keep the dependency set small and
justify each addition.

### 8.2 Tailwind vs custom UI vs shadcn/ui

Recommended approach: **Tailwind + selectively adopted shadcn/ui +
SNS-specific design system**.

-   Use shadcn/ui for common foundations such as dialogs, dropdowns,
    tabs, forms, and accessible primitives.
-   Customize colors, spacing, typography, radii, and interaction states
    to establish SNS identity.
-   Build bespoke components for Japanese learning content, furigana,
    lesson navigation, competency maps, question interactions, review
    cards, and game experiences.
-   Do not ship an unmodified generic dashboard template.

Use a fully custom component system only if the builder can maintain
accessibility and delivery speed without unnecessary complexity.

### 8.3 Database choice

**Neon Postgres is recommended if hosted sync and managed cloud
persistence are desired.**

Use relational tables for: - competencies and prerequisites; -
curriculum hierarchy; - content metadata; - questions and answer keys; -
attempts and responses; - review scheduling; - mastery/evidence
events; - simulation state; - exam attempts; - settings and study
plans; - references and release metadata.

Use JSON only for genuinely variable structured payloads such as
branching scenario definitions or versioned question configuration. Keep
core relationships queryable and constrained.

Use pooled connections for application traffic where appropriate; use
direct connections for migrations or workflows that require a stable
session. Confirm driver and transaction compatibility for the chosen
deployment runtime.

### 8.4 Important cost and privacy qualification

"No paid AI API" does not mean "the entire application is guaranteed to
cost zero."

-   Vercel Hobby is intended for personal, non-commercial projects and
    has usage limits.
-   Neon has plan-specific quotas and limits that can change.
-   Domain registration, storage, audio hosting, backups, and other
    services may incur costs.
-   Review current terms and quotas before deployment; do not assume
    free tiers are unlimited or permanent.

For a single-owner private app, begin with free tiers only if their
current terms fit the intended personal use. Add budget/usage alerts
where available.

### 8.5 Alternative architecture if zero recurring hosting cost is the priority

If the priority changes from hosted multi-device access to local control
and minimal recurring service costs, evaluate: - Next.js or a simpler
Vite/React client; - SQLite (for example, a local application
database); - local-first persistence and exportable backups; -
self-hosted deployment or a local-only app.

This may reduce hosted database dependence but changes backup, sync,
availability, and device-access behavior. Do not silently switch to
SQLite while still promising cloud sync.

### 8.6 Architecture style

Use a **modular monolith**, not microservices.

Suggested logical modules: 1. Presentation and navigation. 2. Curriculum
and content. 3. Exercise engine. 4. Review scheduler. 5. Simulation
engine. 6. Assessment engine. 7. Deterministic intelligence engine. 8.
Progress and analytics. 9. Persistence and import/export. 10. Settings
and privacy.

Keep business rules in domain/service modules rather than burying them
in React components or database queries.

### 8.7 Next.js implementation guidance

-   Use Server Components by default for server-rendered pages and
    secure data fetching.
-   Use Client Components only where interaction, browser APIs, or local
    state are required.
-   Use Route Handlers for explicit HTTP endpoints when needed; do not
    create redundant API layers for every internal operation.
-   Keep secrets and database credentials server-side.
-   Validate all mutations at the server boundary.
-   Use server-side authorization checks for every private data
    operation.
-   Avoid putting sensitive owner data in public/static output.
-   Choose caching behavior deliberately for private, changing learning
    progress.
-   Ensure the app can be built and run outside Vercel where practical,
    reducing platform lock-in.

### 8.8 Private single-owner access

SNS is private. Implement: - no public sign-up; - no public user
directory; - owner-only access; - protected application routes and
server mutations; - secure session handling; - rate limiting or
equivalent protection for authentication endpoints; - safe secret
management; - logout and session expiration.

The AI builder may recommend an authentication library compatible with
the selected stack, but must explain the choice and avoid hard-coded
credentials, plaintext passwords, or client-side-only route protection.

If the app is deployed publicly on the internet, "private project" does
not itself make the app private. Authentication and authorization are
mandatory.

------------------------------------------------------------------------

## 9. Data Model: Conceptual Requirements

Design the final relational schema with normalized core entities. Exact
table names may differ if documented.

### 9.1 Core entities

-   `owner_profile`
-   `user_settings`
-   `learning_stage`
-   `module`
-   `unit`
-   `lesson`
-   `learning_item`
-   `competency`
-   `competency_prerequisite`
-   `content_competency`
-   `question`
-   `question_option`
-   `answer_key`
-   `content_reference`
-   `content_release`
-   `lesson_progress`
-   `exercise_attempt`
-   `question_response`
-   `competency_evidence`
-   `mastery_snapshot`
-   `review_item`
-   `review_event`
-   `study_plan`
-   `study_session`
-   `game_definition`
-   `game_attempt`
-   `simulation_scenario`
-   `simulation_node`
-   `simulation_attempt`
-   `exam_blueprint`
-   `exam_attempt`
-   `exam_response`
-   `recommendation_event`
-   `activity_event`

### 9.2 Data integrity

-   Use stable IDs; do not rely on array position as identity.
-   Use foreign keys for relational integrity.
-   Add indexes for common lookups such as due reviews, competency
    history, and recent attempts.
-   Store timestamps consistently in UTC; format for the learner's
    locale in the UI.
-   Store content versions and attempt snapshots so historical results
    remain interpretable after content changes.
-   Avoid destructive updates to questions that would invalidate old
    attempts.
-   Make progress recalculable from evidence where practical.
-   Keep private owner data scoped to the authenticated owner even if
    the first release has only one owner.

### 9.3 Seed and migration policy

-   Database schema changes must be versioned as migrations.
-   Seed data must be repeatable and safe to run in development.
-   Do not reset or overwrite production learning history during routine
    seeding.
-   Separate demo content from verified content.
-   Provide a safe backup/export path before major migrations.

------------------------------------------------------------------------

## 10. Navigation and Information Architecture

Suggested primary navigation:

-   **Home**
-   **Learn** --- curriculum and Learning Studio
-   **Practice** --- deliberate exercises
-   **Review** --- spaced repetition
-   **Simulate** --- Simulation Lab
-   **Game Zone**
-   **Exams** --- Exam Center
-   **Progress** --- Learning Intelligence Center

Secondary/settings areas: - SSW Food Manufacturing (may be a curriculum
filter or focused hub, not necessarily a separate silo) - References -
Settings - About SNS / Changelog

Keep the primary navigation compact. On mobile, use a clear compact
navigation pattern and preserve the most important "Continue learning"
action.

------------------------------------------------------------------------

## 11. Privacy, Security, and Data Ownership

-   Collect only data required for the personal learning experience.
-   Do not add analytics or third-party tracking by default.
-   Do not expose learning history publicly.
-   Do not send personal learning data to an AI API.
-   Keep database credentials and auth secrets in server-side
    environment variables.
-   Validate and authorize every server mutation.
-   Protect against common web risks, including injection, cross-site
    scripting, CSRF where relevant, insecure direct object references,
    and session misuse.
-   Provide data export and a documented backup/restore process.
-   Explain what data is stored and where.
-   Do not claim end-to-end encryption unless it is actually implemented
    and verified.

------------------------------------------------------------------------

## 12. Quality Assurance and Acceptance Criteria

### 12.1 Product acceptance

The initial usable release must demonstrate: - owner-only access; -
dashboard with meaningful next action; - navigable curriculum with at
least one complete learning path; - lesson content and exercises; -
saved progress; - review scheduling; - competency-linked evidence; - a
functioning optional game or mini-game; - one deterministic branching
simulation; - one structured assessment flow; - a progress view with
transparent explanations; - references/content status display; - a
changelog visible in the app or repository and maintained in
`CHANGELOG.md`.

Do not build dozens of empty feature pages to create the appearance of
completeness.

### 12.2 Learning logic tests

Test: - answer evaluation and accepted variants; - question selection
balancing; - prerequisite evaluation; - review due-date calculations; -
difficulty adjustment thresholds; - evidence weighting and game
contribution caps; - mastery state transitions; - readiness coverage
calculations; - branching scenario transitions; - historical attempt
stability after content version changes.

### 12.3 UI and accessibility tests

Test: - responsive layouts; - keyboard navigation; - focus visibility; -
form validation and error states; - readable Japanese text and
furigana; - reduced-motion behavior; - loading, empty, and failure
states; - session resume; - protected routes.

### 12.4 Engineering quality

-   TypeScript strict mode where practical.
-   Lint and formatting checks.
-   Automated tests for critical domain logic.
-   Database migrations committed to version control.
-   No secrets in source control.
-   No dead navigation links or inert primary buttons.
-   No misleading progress values or fabricated content.
-   Production build must pass before release.

------------------------------------------------------------------------

## 13. Phased Implementation Roadmap

Build incrementally. Each phase must end with a usable, testable result
and a changelog entry.

### Phase 0 --- Product and technical foundation

-   Confirm decisions and assumptions.
-   Establish repository, app shell, design tokens, route map, and
    architecture boundaries.
-   Set up database, migrations, owner-only access, environment
    handling, and CI checks.
-   Add `README.md`, `CHANGELOG.md`, contribution/AI-builder notes, and
    versioning policy.

**Exit condition:** private app shell runs locally and can be deployed
to a protected environment.

### Phase 1 --- Curriculum and competency foundation

-   Define curriculum hierarchy and competency graph.
-   Define content metadata, status, references, and versioning.
-   Seed a small, coherent, reviewed beginner learning path.
-   Add content validation tests.

**Exit condition:** content can be navigated and prerequisites can be
evaluated.

### Phase 2 --- Core learning loop

-   Implement Learning Studio.
-   Implement exercises and answer evaluation.
-   Save lesson progress, attempts, and evidence.
-   Separate completion from mastery.

**Exit condition:** learner can complete a lesson, practise, leave,
return, and see accurate history.

### Phase 3 --- Review and adaptive foundations

-   Implement review scheduling.
-   Implement competency evidence aggregation.
-   Add weakness signals, difficulty rules, and explainable
    recommendations.
-   Add initial Learning Intelligence Center.

**Exit condition:** the system can recommend meaningful next actions
from actual recorded performance.

### Phase 4 --- Game Zone and Simulation Lab

-   Add lesson mini-games.
-   Add at least two Game Zone experiences.
-   Implement capped game evidence.
-   Add deterministic branching simulations.

**Exit condition:** games and simulations work without AI APIs and do
not gate curriculum progress.

### Phase 5 --- Assessment and exam preparation

-   Add exam blueprints, timed/untimed attempts, scoring, and review.
-   Add track-specific readiness estimates with coverage/confidence.
-   Add exam history and targeted remediation.

**Exit condition:** a complete practice exam can be taken, scored,
reviewed, and used for recommendations.

### Phase 6 --- SSW Food Manufacturing integration

-   Expand SSW content progressively across the learning stages.
-   Add workplace language and domain competency maps.
-   Add Shokuhin Factory game scenarios and workplace simulations.
-   Verify references and domain claims.

**Exit condition:** SSW content is integrated into the same competency
journey, not an isolated disconnected course.

### Phase 7 --- Daily learning experience and polish

-   Add planner, configurable goals, session resume, and fatigue-aware
    pacing.
-   Improve Japanese display preferences, audio, responsive behavior,
    and accessibility.
-   Add export/backup and operational checks.

**Exit condition:** the product supports sustainable daily use.

### Phase 8 --- PWA, offline, and long-term hardening

-   Add installability and offline capabilities where justified.
-   Cache appropriate static curriculum assets and selected learning
    activities.
-   Define sync conflict behavior if local-first editing is supported.
-   Perform security, performance, and recovery review.

**Exit condition:** offline behavior is predictable, data is
recoverable, and the application is stable.

------------------------------------------------------------------------

## 14. Git, Version Control, Changelog, and Release Discipline

This is a mandatory product requirement, not optional housekeeping.

### 14.1 Repository expectations

Use a private Git repository. Keep at least: - `README.md` ---
product-facing project overview. - `CHANGELOG.md` --- chronological
release notes. - `docs/` --- product/architecture documents as needed. -
`.github/` --- issue/PR templates and workflows where GitHub is used. -
database migrations and tests under clear, consistent directories.

### 14.2 Commit convention

Use Conventional Commits, for example: -
`feat(learning): add lesson progression` -
`feat(review): implement spaced repetition queue` -
`fix(exams): correct section scoring` -
`docs(readme): clarify product roadmap` -
`refactor(intelligence): isolate mastery calculations` -
`test(simulation): cover branching transitions` -
`chore(deps): update framework dependencies`

Keep commits focused and understandable. Do not use vague messages such
as `update`, `changes`, or `final`.

### 14.3 Changelog

Maintain `CHANGELOG.md` using a Keep a Changelog-style structure: -
`Added` - `Changed` - `Fixed` - `Removed` - `Security` - `Deprecated`

Every meaningful feature, behavior change, bug fix, migration, or
release must be recorded. Include dates and version numbers. Do not
rewrite history to hide regressions.

The README must include a short "Latest Updates" section and link to the
full changelog.

### 14.4 Semantic versioning

Use `MAJOR.MINOR.PATCH`: - **MAJOR:** incompatible data model, behavior,
or product contract changes. - **MINOR:** backward-compatible product
features or substantial capabilities. - **PATCH:** backward-compatible
fixes, refinements, and small improvements.

For early development, `0.x` versions are acceptable; document that the
product is pre-1.0 and may change.

### 14.5 Branches and pull requests

Even for a solo project, use small branches for meaningful features when
practical: - `main` should remain deployable. - Feature branches should
have a clear scope. - PR descriptions should state purpose,
implementation, tests, migration impact, screenshots where useful, and
changelog entry. - Do not merge a feature that changes user-visible
behavior without updating the changelog. - For direct commits to `main`,
preserve the same discipline in commit messages and release notes.

### 14.6 AI builder must maintain history

Whenever the AI builder changes the project: 1. summarize what changed;
2. list files/modules affected; 3. state tests run and results; 4.
identify known limitations; 5. update `CHANGELOG.md`; 6. propose a clear
Conventional Commit message; 7. identify whether the change requires a
version bump or database migration.

Do not claim that a commit, PR, push, or deployment occurred unless the
relevant tool actually performed it.

------------------------------------------------------------------------

## 15. Initial Repository Structure (Suggested)

Adapt to the selected tooling, but preserve clear boundaries. Example:

``` text
sns/
├─ README.md
├─ CHANGELOG.md
├─ SNS Master AI Generation Specification v2.0.md
├─ package.json
├─ next.config.ts
├─ tsconfig.json
├─ drizzle.config.ts
├─ .env.example
├─ .github/
│  ├─ ISSUE_TEMPLATE/
│  └─ PULL_REQUEST_TEMPLATE.md
├─ docs/
│  ├─ product/
│  ├─ architecture/
│  └─ decisions/
├─ public/
│  ├─ audio/
│  └─ images/
├─ src/
│  ├─ app/
│  ├─ components/
│  │  ├─ ui/
│  │  ├─ learning/
│  │  ├─ practice/
│  │  ├─ games/
│  │  └─ progress/
│  ├─ modules/
│  │  ├─ curriculum/
│  │  ├─ exercises/
│  │  ├─ review/
│  │  ├─ simulations/
│  │  ├─ assessments/
│  │  ├─ intelligence/
│  │  └─ progress/
│  ├─ content/
│  │  ├─ curriculum/
│  │  ├─ questions/
│  │  ├─ scenarios/
│  │  └─ references/
│  ├─ db/
│  │  ├─ schema/
│  │  ├─ migrations/
│  │  └─ seed/
│  ├─ lib/
│  └─ styles/
└─ tests/
   ├─ unit/
   ├─ integration/
   └─ e2e/
```

Do not force this exact folder structure if the framework or builder has
a better idiomatic structure. Preserve the separation of concerns.

------------------------------------------------------------------------

## 16. First Build Deliverables

Before expanding the application, produce these deliverables in order:

1.  A concise architecture decision record confirming the stack and any
    deviations.
2.  A route map and navigation prototype.
3.  A competency model and initial curriculum outline.
4.  A relational schema and migration plan.
5.  A working private application shell.
6.  A small but complete beginner learning path with verified/reviewed
    status clearly marked.
7.  One end-to-end learning loop: lesson → exercise → evidence →
    review/recommendation.
8.  A functioning changelog and version-control workflow.

Do not start by building every feature page. Prioritize a small,
complete, reliable vertical slice.

------------------------------------------------------------------------

## 17. Sources and Technical References

Technical choices must be rechecked against current official
documentation at implementation time. This specification is a product
and architecture baseline, not a substitute for version-specific
documentation.

-   [Next.js App Router documentation](https://nextjs.org/docs/app)
-   [Next.js Server and Client
    Components](https://nextjs.org/docs/app/getting-started/server-and-client-components)
-   [Next.js Route
    Handlers](https://nextjs.org/docs/app/getting-started/route-handlers)
-   [Next.js deployment
    options](https://nextjs.org/docs/app/guides/deploying-to-platforms)
-   [Neon Serverless
    Driver](https://neon.com/docs/serverless/serverless-driver)
-   [Neon connection
    pooling](https://neon.com/docs/connect/connection-pooling)
-   [Vercel Hobby plan](https://vercel.com/docs/plans/hobby)
-   [Vercel limits](https://vercel.com/docs/limits)

These links support stack evaluation only. They do not constitute
references for Japanese-language or SSW Food Manufacturing curriculum
content. Curriculum sources must be selected, checked, and recorded
separately.

------------------------------------------------------------------------

## 18. Final Instruction

Build SNS as a coherent, private, long-term learning product. Optimize
for educational integrity, maintainability, transparent progress, and
sustainable daily use---not feature count.

When trade-offs arise, prioritize in this order:

1.  Correctness and learning integrity.
2.  Privacy and data safety.
3.  A complete, reliable core learning loop.
4.  Clear and explainable progress.
5.  Comfortable and accessible UX.
6.  Maintainable architecture.
7.  Optional enrichment and visual polish.

If a feature is not ready, label it as planned or unavailable rather
than simulating a working feature. If content is not verified, label it
honestly. If a metric is uncertain, show its uncertainty. Keep the
product useful without AI APIs, without mandatory games, and without
turning the learning journey into a rigid checklist.
