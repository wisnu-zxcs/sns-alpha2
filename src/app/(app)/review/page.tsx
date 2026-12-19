import type { Metadata } from "next";
import Link from "next/link";
import { ReviewSession } from "@/components/learning/review-session";
import { catalog } from "@/content/curriculum";
import { requireOwner } from "@/lib/auth/owner";
import { toPublicQuestion } from "@/modules/learning/questions";
import { describeInterval } from "@/modules/review/scheduler";
import {
  getDueQuestions,
  getExtraQuestions,
  getReviewSummary,
} from "@/modules/review/service";

export const metadata: Metadata = { title: "Review" };

type Props = { searchParams: Promise<{ mode?: string }> };

export default async function ReviewPage({ searchParams }: Props) {
  const { mode } = await searchParams;
  const owner = await requireOwner();
  const now = new Date();

  if (mode === "due" || mode === "extra") {
    const questions =
      mode === "due"
        ? await getDueQuestions(owner.id, now)
        : await getExtraQuestions(owner.id, now);
    return (
      <div className="space-y-4">
        <h1 className="font-serif text-3xl font-semibold">Review</h1>
        {questions.length === 0 ? (
          <p className="rounded-2xl border border-line bg-surface p-5">
            Nothing to review in this mode.{" "}
            <Link className="underline" href="/review">
              Back to Review
            </Link>
          </p>
        ) : (
          <ReviewSession
            questions={questions.map(toPublicQuestion)}
            manual={mode === "extra"}
          />
        )}
      </div>
    );
  }

  const summary = await getReviewSummary(owner.id, now);
  const titles = new Map(catalog.competencies.map((c) => [c.id, c.title]));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-semibold">Review</h1>
        <p className="text-ink-muted">
          Spaced review brings questions back just before you would forget
          them. A question joins your review queue once you answer it in a
          lesson.
        </p>
      </header>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-2 font-serif text-lg font-semibold">Your queue</h2>
        {summary.total === 0 ? (
          <p className="text-sm">
            Nothing to review yet. Answer practice questions in a{" "}
            <Link className="underline" href="/learn">
              lesson
            </Link>{" "}
            and they will appear here.
          </p>
        ) : (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            <dt className="text-ink-muted">Due now</dt>
            <dd>{summary.dueNow}</dd>
            <dt className="text-ink-muted">Next due</dt>
            <dd>
              {summary.dueNow > 0
                ? "Now"
                : summary.nextDueAt
                  ? describeInterval(summary.nextDueAt, now)
                  : "Nothing scheduled"}
            </dd>
            <dt className="text-ink-muted">In your queue</dt>
            <dd>{summary.total}</dd>
            <dt className="text-ink-muted">Reviewed in the last 24 hours</dt>
            <dd>{summary.reviewedLast24h}</dd>
            {summary.oftenForgotten > 0 && (
              <>
                <dt className="text-ink-muted">Often forgotten</dt>
                <dd>{summary.oftenForgotten}</dd>
              </>
            )}
          </dl>
        )}
        <div className="mt-4 flex flex-wrap gap-3">
          {summary.dueNow > 0 && (
            <Link
              href="/review?mode=due"
              className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary hover:bg-primary-hover"
            >
              Start review ({Math.min(summary.dueNow, 10)} of {summary.dueNow})
            </Link>
          )}
          {summary.total > summary.dueNow && (
            <Link
              href="/review?mode=extra"
              className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface-2 px-4 py-2 font-semibold hover:bg-line"
            >
              Review anyway
            </Link>
          )}
        </div>
        {summary.total > summary.dueNow && (
          <p className="mt-2 text-xs text-ink-muted">
            Reviewing early records your answer as evidence. A correct early
            answer does not change the schedule; a wrong one does.
          </p>
        )}
      </section>

      {summary.byCompetency.length > 0 && (
        <section className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="mb-2 font-serif text-lg font-semibold">By skill</h2>
          <ul className="space-y-2 text-sm">
            {summary.byCompetency.map((c) => (
              <li key={c.competencyId}>
                <span className="font-semibold">{titles.get(c.competencyId) ?? c.competencyId}</span>
                <span className="text-ink-muted">
                  {" "}· {c.items} {c.items === 1 ? "question" : "questions"} · {c.dueNow} due
                  {c.nextDueAt && c.dueNow === 0 ? ` · next ${describeInterval(c.nextDueAt, now)}` : ""}
                  {c.oftenForgotten > 0 ? ` · ${c.oftenForgotten} often forgotten` : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
