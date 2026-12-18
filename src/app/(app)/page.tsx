import { appVersion, currentPhase } from "@/lib/version";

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
        <p className="font-semibold">ℹ Foundation build · v{appVersion}</p>
        <p>
          SNS is being built in tested stages. You are on {currentPhase}. The
          learning areas below are planned and are not available yet, so
          nothing here shows progress that does not exist.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card title="Continue learning">
          <p>
            No lessons yet. The curriculum and first beginner path arrive in
            Phase 1–2.
          </p>
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="min-h-11 cursor-not-allowed rounded-xl bg-surface-2 px-4 py-2 text-ink-muted"
          >
            Planned · Phase 2
          </button>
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
          <li>Version history under About &amp; Changelog</li>
        </ul>
      </Card>
    </div>
  );
}
