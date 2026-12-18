import Link from "next/link";
import { catalog } from "@/content/curriculum";
import { appVersion, currentPhase } from "@/lib/version";
import { curriculumTree } from "@/modules/curriculum/queries";
import { lessonSlug } from "@/modules/curriculum/slug";

const firstLesson = curriculumTree(catalog)[0].modules[0].units[0].lessons[0];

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

export default function HomePage() {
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
          can read the beginner path, but exercises and progress tracking do
          not exist yet, so nothing here shows progress that does not exist.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Continue learning">
          <p>
            Start at the beginning of the beginner path. Your place is not
            saved yet; that arrives with the learning loop in Phase 2.
          </p>
          <Link
            href={`/learn/${lessonSlug(firstLesson.id)}`}
            className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary hover:bg-primary-hover"
          >
            Open: {firstLesson.title}
          </Link>
        </Card>
        <Card title="Current stage">
          <p>
            Not started. Your stage will come from your own evidence once the
            learning loop exists.
          </p>
        </Card>
        <Card title="Due reviews">
          <p>Spaced review is planned for Phase 3. Nothing is scheduled.</p>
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
          <li>Honest content status labels and a competency map</li>
          <li>Version history under About &amp; Changelog</li>
        </ul>
      </Card>
    </div>
  );
}
