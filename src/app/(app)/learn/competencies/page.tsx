import type { Metadata } from "next";
import Link from "next/link";
import { StatusBadge, Tag } from "@/components/learning/status-badge";
import { requireOwner } from "@/lib/auth/owner";
import { getEvidenceByCompetency } from "@/modules/learning/service";
import { catalog } from "@/content/curriculum";
import { topologicalOrder } from "@/modules/curriculum/graph";
import { lessonsTeaching } from "@/modules/curriculum/queries";
import {
  competencyGroupLabel,
  sswLevelLabel,
} from "@/modules/curriculum/schema";
import { lessonSlug } from "@/modules/curriculum/slug";

export const metadata: Metadata = { title: "Competency map" };

export default async function CompetencyMapPage() {
  const owner = await requireOwner();
  const evidence = await getEvidenceByCompetency(owner.id);
  const byId = new Map(catalog.competencies.map((c) => [c.id, c]));
  const ordered = topologicalOrder(catalog.competencies).map(
    (id) => byId.get(id)!,
  );

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm">
          <Link className="underline" href="/learn">
            ← Learn
          </Link>
        </p>
        <h1 className="font-serif text-3xl font-semibold">Competency map</h1>
        <p className="text-ink-muted">
          Competencies are what you can do, not lessons you have opened. They
          are listed with prerequisites first.
        </p>
      </header>

      <ol className="space-y-4">
        {ordered.map((c) => {
          const taughtIn = lessonsTeaching(catalog, c.id);
          return (
            <li
              key={c.id}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <h2 className="font-serif text-lg font-semibold">{c.title}</h2>
              <p className="text-sm text-ink-muted">{c.description}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <StatusBadge status={c.status} />
                <Tag>{competencyGroupLabel[c.group]}</Tag>
                {c.sswLevel && (
                  <Tag>SSW level: {sswLevelLabel[c.sswLevel]}</Tag>
                )}
              </div>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                <dt className="text-ink-muted">Needs first</dt>
                <dd>
                  {c.prerequisiteIds.length === 0
                    ? "Nothing"
                    : c.prerequisiteIds
                        .map((p) => byId.get(p)?.title ?? p)
                        .join("; ")}
                </dd>
                <dt className="text-ink-muted">Taught in</dt>
                <dd>
                  {taughtIn.map((l, i) => (
                    <span key={l.id}>
                      {i > 0 && ", "}
                      <Link
                        className="underline"
                        href={`/learn/${lessonSlug(l.id)}`}
                      >
                        {l.title}
                      </Link>
                    </span>
                  ))}
                </dd>
                <dt className="text-ink-muted">Evidence</dt>
                <dd>
                  {(() => {
                    const e = evidence.get(c.id);
                    return e
                      ? `${e.correct} correct of ${e.answers} answers. This is a raw count, not a mastery score.`
                      : "No answers yet.";
                  })()}
                </dd>
              </dl>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
