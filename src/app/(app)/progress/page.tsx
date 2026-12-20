import type { Metadata } from "next";
import Link from "next/link";
import { MasteryBadge } from "@/components/learning/status-badge";
import { catalog } from "@/content/curriculum";
import { requireOwner } from "@/lib/auth/owner";
import { difficultyInfo } from "@/modules/intelligence/difficulty";
import { errorTypeInfo } from "@/modules/intelligence/errors";
import { masteryConfig } from "@/modules/intelligence/mastery";
import { getIntelligenceSnapshot } from "@/modules/intelligence/service";
import { describeInterval } from "@/modules/review/scheduler";

export const metadata: Metadata = { title: "Progress" };
export const dynamic = "force-dynamic";

const retentionText = {
  unknown: "Not enough review answers to estimate.",
  holding: "Holding: recent reviews are mostly correct.",
  mixed: "Mixed: recent reviews are partly correct.",
  fading: "Fading: recent reviews are often wrong.",
} as const;

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-serif text-lg font-semibold">{title}</h2>
      {hint && <p className="mb-2 text-sm text-ink-muted">{hint}</p>}
      <div className="mt-2 space-y-2 text-sm">{children}</div>
    </section>
  );
}

export default async function ProgressPage() {
  const owner = await requireOwner();
  const s = await getIntelligenceSnapshot(owner.id);
  const rows = catalog.competencies.map((c) => ({
    c,
    state: s.states.get(c.id)!,
    weak: s.weaknesses.get(c.id)!,
    diff: s.difficulties.get(c.id)!,
  }));
  const strengths = rows.filter((r) => r.state.status === "mastered" || r.state.status === "proficient");
  const attention = rows.filter((r) => r.weak.level !== "none");
  const polish = rows.filter((r) => r.state.status === "proficient");
  const noEvidence = rows.filter((r) => r.state.status === "no_evidence");
  const none = <p className="text-ink-muted">Nothing here yet.</p>;

  return (
    <div className="space-y-6">
      <header>
        <p lang="ja" className="jp text-sm text-ink-muted">進捗</p>
        <h1 className="font-serif text-3xl font-semibold">Learning Intelligence Center</h1>
        <p className="text-ink-muted">
          Everything here comes from your saved answers, by fixed rules. There
          is no hidden score and no AI judging you. Where evidence is thin, it
          says so.
        </p>
      </header>

      <Section title="Recommended next actions" hint="Each one says why.">
        {s.recommendations.length === 0 ? (
          none
        ) : (
          <ul className="space-y-3">
            {s.recommendations.slice(0, 5).map((r) => (
              <li key={r.id} className="rounded-xl border border-line bg-surface-2 p-3">
                <p className="font-semibold">{r.title}</p>
                <p className="text-ink-muted">Why: {r.reason}</p>
                <Link
                  href={r.href}
                  className="mt-2 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary hover:bg-primary-hover"
                >
                  {r.cta}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Strengths" hint="Skills with enough correct answers.">
        {strengths.length === 0 ? none : (
          <ul className="space-y-2">
            {strengths.map(({ c, state }) => (
              <li key={c.id} className="flex flex-wrap items-center gap-2">
                <span className="font-semibold">{c.title}</span>
                <MasteryBadge status={state.status} />
                <span className="text-ink-muted">{state.explanation}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Needs attention" hint="Only when the evidence shows a pattern, not a single mistake.">
        {attention.length === 0 ? (
          <p className="text-ink-muted">No skill shows a weakness pattern right now.</p>
        ) : (
          <ul className="space-y-3">
            {attention.map(({ c, weak, diff }) => (
              <li key={c.id}>
                <p className="font-semibold">
                  {weak.level === "attention" ? "▲ Attention" : "● Watch"}: {c.title}
                </p>
                <ul className="list-inside list-disc text-ink-muted">
                  {weak.signals.map((x) => <li key={x.id}>{x.text}</li>)}
                </ul>
                <p className="text-ink-muted">
                  Question mix: {difficultyInfo[diff.level].label}. {diff.reason}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Why answers were missed" hint="Labels are given only when the evidence supports them.">
        {s.errors.length === 0 ? (
          <p className="text-ink-muted">No recent misses to explain.</p>
        ) : (
          <ul className="space-y-3">
            {s.errors.map((e) => (
              <li key={e.questionId}>
                <p className="font-semibold">
                  {e.prompt} <span className="font-normal text-ink-muted">· {e.competencyTitles.join(", ")}</span>
                </p>
                <p>
                  {e.certainty === "supported" ? "✔" : "?"} {errorTypeInfo[e.type].label}
                  {e.certainty === "uncertain" && " (uncertain)"}
                </p>
                <p className="text-ink-muted">
                  {e.detail}
                  {e.confusedWithText && <> You kept choosing <span className="jp" lang="ja">{e.confusedWithText}</span>.</>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Needs polish" hint="Proficient, but not yet mastered.">
        {polish.length === 0 ? none : (
          <ul className="space-y-2">
            {polish.map(({ c, state }) => (
              <li key={c.id}>
                <span className="font-semibold">{c.title}</span>
                <ul className="list-inside list-disc text-ink-muted">
                  {state.missing.map((m) => <li key={m}>{m}</li>)}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Retention" hint="An estimate from your review answers, with its confidence. It is not a measurement.">
        <ul className="space-y-1">
          {rows.filter((r) => r.state.answers > 0).map(({ c, state }) => (
            <li key={c.id}>
              <span className="font-semibold">{c.title}</span>: {retentionText[state.retention]}{" "}
              <span className="text-ink-muted">(confidence: {state.confidence})</span>
            </li>
          ))}
          {rows.every((r) => r.state.answers === 0) && none}
        </ul>
        <p className="text-ink-muted">
          Reviews due now: {s.review.dueNow}.{" "}
          {s.review.dueNow === 0 && s.review.nextDueAt
            ? `Next due ${describeInterval(s.review.nextDueAt, s.now)}.`
            : ""}
        </p>
      </Section>

      <Section title="Consistency and recent activity">
        <p>{s.activity.summary}</p>
        <ol className="flex gap-2" aria-label="Answers per day, last 7 days">
          {s.activity.days.map((d) => (
            <li key={d.day} className="min-w-10 flex-1 rounded-lg border border-line bg-surface-2 p-2 text-center">
              <span className="block text-xs text-ink-muted">{d.day.slice(5)}</span>
              <span className="font-semibold">{d.answers}</span>
            </li>
          ))}
        </ol>
        <p className="text-xs text-ink-muted">Days use {s.activity.timeZone} time.</p>
      </Section>

      <Section title="Evidence coverage" hint="How much of the curriculum your answers actually speak for.">
        <p>{s.coverage.summary}</p>
        {noEvidence.length > 0 && (
          <p className="text-ink-muted">
            No evidence yet: {noEvidence.map((r) => r.c.title).join("; ")}.
          </p>
        )}
      </Section>

      <Section title="How to read this page">
        <ul className="list-inside list-disc space-y-1 text-ink-muted">
          <li>Proficient: {masteryConfig.proficient.minAnswers}+ answers and {Math.round(masteryConfig.proficient.minRecentAccuracy * 100)}% recent accuracy.</li>
          <li>Mastered: {masteryConfig.mastered.minAnswers}+ answers, {Math.round(masteryConfig.mastered.minRecentAccuracy * 100)}% recent accuracy, and a correct review after a gap.</li>
          <li>Needs attention needs at least two agreeing signals; one mistake never triggers it.</li>
          <li>Thresholds are conservative defaults and will be tuned from real use.</li>
          <li>All current content is provisional, so these results show practice, not certification.</li>
        </ul>
      </Section>
    </div>
  );
}
