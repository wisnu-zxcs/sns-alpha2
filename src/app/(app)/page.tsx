import Link from "next/link";
import { catalog } from "@/content/curriculum";
import { requireOwner } from "@/lib/auth/owner";
import { appVersion, currentPhase } from "@/lib/version";
import { getIntelligenceSnapshot } from "@/modules/intelligence/service";
import { describeInterval } from "@/modules/review/scheduler";
import { curriculumTree } from "@/modules/curriculum/queries";
import { lessonSlug } from "@/modules/curriculum/slug";

const orderedLessons = curriculumTree(catalog).flatMap((s) =>
  s.modules.flatMap((m) => m.units.flatMap((u) => u.lessons)),
);

function Card({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="mb-2 font-serif text-lg font-semibold">{title}</h2>
      <div className="space-y-2 text-sm text-ink-muted">{children}</div>
    </section>
  );
}

export default async function HomePage() {
  const owner = await requireOwner();
  const snapshot = await getIntelligenceSnapshot(owner.id);
  const statuses = snapshot.lessonStatuses;
  const review = snapshot.review;
  const top = snapshot.recommendations[0];
  const attention = [...snapshot.weaknesses].filter(([, w]) => w.level !== "none");
  const next = orderedLessons.find((l) => statuses.get(l.id) !== "completed");
  const started = statuses.size > 0;
  return (
    <div className="space-y-6">
      <header>
        <p lang="ja" className="jp text-sm text-ink-muted">
          おかえりなさい
        </p>
        <h1 className="font-serif text-3xl font-semibold">Welcome back</h1>
        <p className="mt-1 text-ink-muted">
          Learn Seriously. Play Freely. Progress Intelligently.
        </p>
      </header>

      <div className="rounded-2xl border border-line bg-info-bg p-4 text-sm text-info-ink">
        <p className="font-semibold">ℹ Early build · v{appVersion}</p>
        <p>
          SNS is being built in tested stages. You are on {currentPhase}. You
          can study the beginner path, practise, and review on a schedule.
          Mastery status and recommendations come only from your saved answers,
          by fixed rules, and each one says why.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Continue learning">
          {next ? (
            <>
              <p>
                {started
                  ? "Pick up at the next lesson you have not completed."
                  : "Start at the beginning of the beginner path."}
              </p>
              <Link
                href={`/learn/${lessonSlug(next.id)}`}
                className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary hover:bg-primary-hover"
              >
                Open: {next.title}
              </Link>
            </>
          ) : (
            <p>
              You have marked every lesson in the beginner path complete. More
              lessons will be added in later releases.
            </p>
          )}
        </Card>
        <Card title="Current stage">
          <p>
            {started
              ? `${[...statuses.values()].filter((v) => v === "completed").length} of ${orderedLessons.length} lessons marked complete. A stage level based on mastery is not available yet.`
              : "Not started. Lesson completion will show here."}
          </p>
        </Card>
        <Card title="Due reviews">
          {review.total === 0 ? (
            <p>
              Nothing in your review queue yet. Questions join it when you
              answer them in a lesson.
            </p>
          ) : review.dueNow > 0 ? (
            <>
              <p>{review.dueNow} due now.</p>
              <Link
                href="/review?mode=due"
                className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary hover:bg-primary-hover"
              >
                Start review
              </Link>
            </>
          ) : (
            <p>
              None due now.
              {review.nextDueAt
                ? ` Next due ${describeInterval(review.nextDueAt, new Date())}.`
                : ""}
            </p>
          )}
        </Card>
        <Card title="Needs attention">
          {attention.length === 0 ? (
            <p>
              {snapshot.activity.totalAnswers === 0
                ? "There is no learning data to base advice on yet."
                : "No skill shows a weakness pattern right now."}
            </p>
          ) : (
            <p>
              {attention
                .map(([id]) => catalog.competencies.find((c) => c.id === id)?.title)
                .join("; ")}
            </p>
          )}
        </Card>
        {top && (
          <Card title="Recommended next">
            <p className="font-semibold text-ink">{top.title}</p>
            <p>Why: {top.reason}</p>
            <Link
              href={top.href}
              className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary hover:bg-primary-hover"
            >
              {top.cta}
            </Link>
            <p>
              <Link className="underline" href="/progress">
                See all of Progress
              </Link>
            </p>
          </Card>
        )}
      </div>

      <Card title="What works today">
        <ul className="list-inside list-disc space-y-1">
          <li>Owner-only sign-in (public sign-up is closed)</li>
          <li>Your display preferences, saved in your database</li>
          <li>A small beginner path with prerequisite-aware lessons</li>
          <li>Practice questions with explained answers, saved as evidence</li>
          <li>Lesson completion, kept separate from mastery</li>
          <li>Spaced review and an evidence-based mastery status</li>
          <li>Progress page with explained recommendations, and weakness-aware Practice</li>
          <li>Honest content status labels and a competency map</li>
          <li>Version history under About &amp; Changelog</li>
        </ul>
      </Card>
    </div>
  );
}
