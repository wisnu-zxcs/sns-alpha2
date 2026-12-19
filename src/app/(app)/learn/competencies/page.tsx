import type { Metadata } from "next";
import Link from "next/link";
import { MasteryBadge, StatusBadge, Tag } from "@/components/learning/status-badge";
import { requireOwner } from "@/lib/auth/owner";
import { getCompetencyStates } from "@/modules/intelligence/service";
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
  const states = await getCompetencyStates(owner.id);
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
          are listed with prerequisites first. Status comes only from your
          answers; opening or completing a lesson never raises it.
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
                <dt className="text-ink-muted">Your evidence</dt>
                <dd>
                  <MasteryBadge status={states.get(c.id)!.status} />{" "}
                  <span className="text-ink-muted">
                    {states.get(c.id)!.explanation}
                  </span>
                  {states.get(c.id)!.missing.length > 0 && (
                    <ul className="mt-1 list-inside list-disc text-ink-muted">
                      {states.get(c.id)!.missing.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  )}
                </dd>
                <dt className="text-ink-muted">Confidence</dt>
                <dd>
                  {states.get(c.id)!.confidence} (from {states.get(c.id)!.answers}{" "}
                  answers). Retention:{" "}
                  {states.get(c.id)!.retention === "unknown"
                    ? "not enough review answers to estimate"
                    : `${states.get(c.id)!.retention} (an estimate from review answers)`}
                  .
                </dd>
              </dl>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
