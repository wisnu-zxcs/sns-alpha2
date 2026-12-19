# 0003 — Generated exercises and an evidence log separate from completion

- Status: Accepted
- Date: 2026-12-19
- Phase: 2

## Context

Phase 2 needs exercises, answer evaluation, saved progress and evidence, with completion kept apart from mastery (specification 4 and 5). The specification forbids runtime AI.

## Decision

1. Multiple-choice questions are generated from curriculum items by pure code. Question IDs are stable (`<itemId>#<kind>`), so evidence can refer to them without a question table. Distractor choice and option order use a stable hash, so output is deterministic.
2. Kana options are limited to kana the learner can have met (the lesson's own and its prerequisites).
3. The server recomputes the question and decides correctness. The browser receives options only, never the answer.
4. Each answer is an immutable `question_response`, plus one `competency_evidence` row per competency the item develops, written in one batch. Wrong answers can be retried; every attempt counts.
5. Lesson completion is an explicit owner action stored in `lesson_progress`. It says "finished studying", never "mastered".
6. No mastery claim is made. The UI shows raw counts of correct answers per competency and labels them as such. "Suggested after" availability still treats no competency as met until a mastery model exists.

## Consequences

- Questions cannot drift from content, and adding a lesson with kana or word items yields practice automatically.
- A lesson with a single non-kana item still gets a meaning question because its distractors come from other words and phrases.
- A wrong earlier question ID after content changes simply stops resolving; history rows remain.
- Mastery (recency, spacing, difficulty) is deferred to Phase 3 and will read the evidence log.
