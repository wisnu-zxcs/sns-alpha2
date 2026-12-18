import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import { parseChangelog } from "@/modules/changelog/parse";
import { appVersion, currentPhase, specVersion } from "@/lib/version";

export const metadata: Metadata = { title: "About & Changelog" };

async function loadChangelog() {
  try {
    const file = path.join(process.cwd(), "CHANGELOG.md");
    return parseChangelog(await readFile(file, "utf8"));
  } catch {
    return [];
  }
}

export default async function AboutPage() {
  const releases = await loadChangelog();

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl font-semibold">
          About &amp; Changelog
        </h1>
        <p className="text-ink-muted">
          Specified Nihon-go Skills is a private, single-owner learning studio.
        </p>
      </header>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-serif text-lg font-semibold">Version</h2>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          <dt className="text-ink-muted">App</dt>
          <dd>{appVersion} (pre-1.0; may change)</dd>
          <dt className="text-ink-muted">Specification</dt>
          <dd>{specVersion}</dd>
          <dt className="text-ink-muted">Current phase</dt>
          <dd>{currentPhase}</dd>
        </dl>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-serif text-lg font-semibold">
          Data &amp; privacy
        </h2>
        <ul className="list-inside list-disc space-y-1 text-sm text-ink-muted">
          <li>
            Your sign-in account is stored by Neon Auth in your own Neon
            Postgres project. SNS has no public sign-up.
          </li>
          <li>
            Your preferences, and later your learning history, are stored in
            that same database (AWS Singapore region).
          </li>
          <li>
            The app is hosted on Vercel. No analytics, no third-party
            tracking, and no AI service receives your data.
          </li>
          <li>
            Data is encrypted in transit. SNS does not add its own end-to-end
            encryption.
          </li>
        </ul>
      </section>

      <section aria-labelledby="history" className="space-y-4">
        <h2 id="history" className="font-serif text-lg font-semibold">
          Release history
        </h2>
        {releases.length === 0 && (
          <p className="text-sm text-ink-muted">Changelog unavailable.</p>
        )}
        {releases.map((release) => (
          <article
            key={release.label}
            className="rounded-2xl border border-line bg-surface p-5"
          >
            <h3 className="font-semibold">
              {release.label}
              {release.date && (
                <span className="ml-2 text-sm font-normal text-ink-muted">
                  {release.date}
                </span>
              )}
            </h3>
            {release.groups.map((group) => (
              <div key={group.title} className="mt-3">
                <h4 className="text-sm font-semibold text-ink-muted">
                  {group.title}
                </h4>
                <ul className="mt-1 list-inside list-disc space-y-1 text-sm">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </article>
        ))}
      </section>
    </div>
  );
}
