import type { Metadata } from "next";
import { StatusBadge } from "@/components/learning/status-badge";
import { catalog } from "@/content/curriculum";
import { statusCounts } from "@/modules/curriculum/queries";
import {
  contentStatusInfo,
  contentStatusValues,
} from "@/modules/curriculum/schema";

export const metadata: Metadata = { title: "Content status and references" };

export default function ReferencesPage() {
  const counts = statusCounts(catalog);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-serif text-3xl font-semibold">
          Content status and references
        </h1>
        <p className="text-ink-muted">
          How much to trust what you study, and where it comes from.
        </p>
      </header>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-2 font-serif text-lg font-semibold">
          Current content release
        </h2>
        <p className="text-sm">
          Version {catalog.release.version}, released{" "}
          {catalog.release.releasedOn}.
        </p>
        <p className="mt-1 text-sm text-ink-muted">{catalog.release.notes}</p>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-3 font-serif text-lg font-semibold">
          What each status means
        </h2>
        <ul className="space-y-3">
          {contentStatusValues.map((s) => (
            <li key={s} className="text-sm">
              <div className="flex items-center gap-2">
                <StatusBadge status={s} />
                <span className="text-ink-muted">
                  {counts[s]} {counts[s] === 1 ? "item" : "items"} right now
                </span>
              </div>
              <p className="mt-1 text-ink-muted">
                {contentStatusInfo[s].description}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-2 font-serif text-lg font-semibold">References</h2>
        {catalog.references.length === 0 ? (
          <p className="text-sm text-ink-muted">
            No external references recorded yet. All current content is an AI
            draft that has not been checked by a person, so none of it is
            marked Verified. References are added when a reviewer checks
            content against a source.
          </p>
        ) : (
          <ul className="space-y-3 text-sm">
            {catalog.references.map((r) => (
              <li key={r.id}>
                <p className="font-semibold">{r.title}</p>
                <p className="text-ink-muted">{r.organization}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
