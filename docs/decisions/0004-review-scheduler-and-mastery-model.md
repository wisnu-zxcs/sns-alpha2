# 0004 — Transparent review scheduler and a derived, conservative mastery model

- Status: Accepted
- Date: 2026-12-19
- Phase: 3

## Context

The specification asks for explainable, tunable spaced review (4.4, 5.3) and for keeping exposure, practice, proficiency, mastery and retention separate (5.6). A single correct answer, repeated easy practice, opening a lesson or experimental content must not produce mastery.

## Decision

1. **Scheduler**: an SM-2-inspired pure function with all numbers in `scheduleConfig`. Four grades: again (back in 10 minutes, lapse counted, ease lowered), hard, good, easy. Early steps are fixed (1 and 3 days for good, 3 and 6 for easy); later steps grow by ease; intervals are capped at 180 days.
2. **Who moves the schedule**: practice only introduces a question to review or graduates it from its first step. Afterwards only review answers change the interval, so cramming cannot inflate it. A correct "review anyway" answer on a not-due item records evidence but leaves the schedule alone; a wrong one still counts as forgotten.
3. **Rating**: a correct review answer is first saved as Good. The learner may then pick Hard, Good or Easy; the server recomputes from the stored before-state, so ratings cannot compound or apply to a stale answer.
4. **History**: `review_log` stores the state before and after each review answer.
5. **Mastery is derived, not stored.** A pure model reads answers per competency and returns a status, a confidence level, a retention estimate, and the reasons and missing requirements. Thresholds live in `masteryConfig`.
6. **Conservative defaults**: Proficient needs 6 answers and 80% recent accuracy (last 10). Mastered needs 10 answers, 90% recent accuracy, and a correct review at least 20 hours after the first correct answer. Experimental content cannot confer mastery. Status can fall when recent accuracy falls.
7. **Met prerequisites**: Proficient or Mastered counts as met for "Suggested after" guidance, which remains a suggestion and never a lock.

## Consequences

- Behaviour can be tuned in two config objects and replaced without UI changes.
- Computing mastery on read costs a query per page; fine at this scale, and snapshots can be added later if needed.
- Retention is an estimate from review answers only and is labelled so.
- Weakness signals, difficulty rules and recommendations build on this in 0.5.0.
