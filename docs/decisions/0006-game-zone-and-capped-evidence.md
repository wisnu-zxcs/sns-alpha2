# 0006 — Game Zone with sealed rounds and capped evidence

- Status: Accepted
- Date: 2026-12-20
- Phase: 4

## Context

The specification (4.5) wants optional, relaxed games that strengthen introduced material but must not gate progression or manufacture mastery by grinding an easy game. Game evidence must be capped and visible.

## Decision

1. **Games reuse `question_response`** with `source = 'game'` (migration 0004 adds the enum value). One evidence path, no new tables, and history stays immutable.
2. **Cap in the mastery model**: counted game answers are at most 25% of the structured (practice + review) answer count, most recent first. With no structured evidence none count. Mastery still needs a correct review after a gap, which games cannot provide. The skill explanation states recorded vs counted game answers.
3. **Games never** create or move review schedules, mark lessons in progress, or feed weakness, error or recommendation rules (those use structured evidence only).
4. **Bands** choose the pool only: Familiar (started lessons), Challenge (items answered at least twice), Mastery Challenge (items from proficient or mastered skills). A pool under 4 items shows a plain explanation, so unintroduced material is never dumped on the learner.
5. **Sealed rounds**: clue, tile and claim tokens are AES-256-GCM sealed with a key derived from a server-only secret, so the browser can neither read nor forge the answer. Rounds are deterministic from a seed.
6. **Two games first**: Kotoba Quest (match) and Nihongo Detective (judge a claim). Listening Café and Sentence Atelier wait for audio and authored sentence content.

## Consequences

- Games feel useful but cannot distort mastery, and the effect is shown to the learner.
- The cap share is one number in `masteryConfig.game`.
- A wrong game answer does not schedule anything; if games should lightly influence review later, that is a deliberate, tested change.
- Sealed tokens are not replay-protected; a repeated token only records another capped game answer.
