# 0005 — Rule-based weakness signals, error taxonomy, difficulty and recommendations

- Status: Accepted
- Date: 2026-12-20
- Phase: 3

## Context

The specification asks for explainable recommendations from recorded performance (4.8, 5.3, 5.4), difficulty that does not overreact to one mistake, weakness detection that admits uncertainty, and an error taxonomy including "Unknown / insufficient evidence" (5.5). There is no runtime AI.

## Decision

1. **Derived on read.** All insights are pure functions over saved answers. Nothing new is stored (no migration).
2. **Weakness signals** (`weakness.ts`): low recent accuracy (under 70% with 4+ recent answers), declining accuracy (down 20 points, last 5 vs previous 5), repeated misses on one question, overdue reviews, fading retention. One accuracy signal gives "watch"; two agreeing give "attention". Overdue reviews alone never count as a weakness.
3. **Error taxonomy** (`errors.ts`), first match wins: confusion (same wrong answer twice), memory lapse (right earlier, wrong after 20+ hours), knowledge gap (2+ misses, never right), possibly careless (one miss after 3+ correct, marked uncertain), otherwise "Unknown / not enough evidence". Only questions with a miss in their last 3 attempts are shown.
4. **Difficulty** (`difficulty.ts`): support below 60% recent accuracy with 4+ answers; challenge only when proficient or mastered with 10+ answers and 90%+ accuracy. It changes which questions are chosen (kind preference, more repeats), never how answers are marked.
5. **Selection** (`selection.ts`): a transparent additive score (due, weakness, unseen, recently wrong, repetition penalty, difficulty fit) with a deterministic hash tie-break seeded by the day. One item once per session, at most 60% of one kind, up to two mixed-retrieval slots from strong skills. Each question carries a reason.
6. **Recommendations** (`recommend.ts`): fixed priority order (due reviews, weak skills, prerequisite gap, continue lesson, next lesson, polish). Every recommendation has a plain-language reason and a real link.
7. **Time zone**: days use Asia/Tokyo until a timezone setting exists.

## Consequences

- Every number is in a config object or a named rule and can be tuned or replaced without UI changes.
- Recommendations are only as good as the evidence; with little evidence they say so.
- Computing on read costs several queries per page, acceptable at single-owner scale.
- A daily study plan that respects available time is deferred.
