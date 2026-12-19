import Link from "next/link";
import { catalog } from "@/content/curriculum";
import { requireOwner } from "@/lib/auth/owner";
import { appVersion, currentPhase } from "@/lib/version";
import { getLessonStatuses } from "@/modules/learning/service";
import { describeInterval } from "@/modules/review/scheduler";
import { getReviewSummary } from "@/modules/review/service";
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
  const [statuses, review] = await Promise.all([
    getLessonStatuses(owner.id),
    getReviewSummary(owner.id),
  ]);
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
          Mastery status comes only from your answers. Recommendations and the
          Learning Intelligence Center are not built yet, so nothing here
          claims more than your saved activity shows.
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
          <p>
            Recommendations will explain why they appear. There is no learning
            data to base any on yet.
          </p>
        </Card>
      </div>

      <Card title="What works today">
        <ul className="list-inside list-disc space-y-1">
          <li>Owner-only sign-in (public sign-up is closed)</li>
          <li>Your display preferences, saved in your database</li>
          <li>A small beginner path with prerequisite-aware lessons</li>
          <li>Practice questions with explained answers, saved as evidence</li>
          <li>Lesson completion, kept separate from mastery</li>
          <li>Spaced review and an evidence-based mastery status</li>
          <li>Honest content status labels and a competency map</li>
          <li>Version history under About &amp; Changelog</li>
        </ul>
      </Card>
    </div>
  );
}
