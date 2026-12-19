import type { Metadata } from "next";
import Link from "next/link";
import { ProgressBadge, StatusBadge, Tag } from "@/components/learning/status-badge";
import { requireOwner } from "@/lib/auth/owner";
import { isMet } from "@/modules/intelligence/mastery";
import { getCompetencyStates } from "@/modules/intelligence/service";
import { getLessonStatuses } from "@/modules/learning/service";
import { Jp } from "@/components/learning/jp-text";
import { catalog } from "@/content/curriculum";
import { availabilityFor, curriculumTree } from "@/modules/curriculum/queries";
import { sswLevelLabel } from "@/modules/curriculum/schema";
import { lessonSlug } from "@/modules/curriculum/slug";

export const metadata: Metadata = { title: "Learn" };

export default async function LearnPage() {
  const owner = await requireOwner();
  const [statuses, states] = await Promise.all([
    getLessonStatuses(owner.id),
    getCompetencyStates(owner.id),
  ]);
  const met = new Set(
    [...states].filter(([, st]) => isMet(st.status)).map(([id]) => id),
  );
  const tree = curriculumTree(catalog);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl font-semibold">Learn</h1>
        <p className="text-ink-muted">
          A small beginner path. Lessons are suggestions in order, never locks:
          you can open any of them.
        </p>
        <p className="mt-3 text-sm">
          <Link className="underline" href="/learn/competencies">
            See the competency map
          </Link>
          {" · "}
          <Link className="underline" href="/references">
            Content status and references
          </Link>
        </p>
      </header>

      {tree.map(({ stage, modules }) => (
        <section key={stage.id} aria-labelledby={stage.id} className="space-y-4">
          <div>
            <h2 id={stage.id} className="font-serif text-2xl font-semibold">
              {stage.title}
              {stage.titleJa && (
                <>
                  {" "}
                  <Jp className="text-base font-normal text-ink-muted">
                    {stage.titleJa}
                  </Jp>
                </>
              )}
            </h2>
            <p className="text-sm text-ink-muted">{stage.description}</p>
            <div className="mt-2">
              <StatusBadge status={stage.status} />
            </div>
          </div>

          {modules.map(({ module, units }) => (
            <div
              key={module.id}
              className="rounded-2xl border border-line bg-surface p-5"
            >
              <h3 className="font-serif text-lg font-semibold">
                {module.title}
              </h3>
              <p className="text-sm text-ink-muted">{module.description}</p>

              {units.map(({ unit, lessons }) => (
                <div key={unit.id} className="mt-4">
                  <h4 className="text-sm font-semibold text-ink-muted">
                    {unit.title}
                  </h4>
                  <ul className="mt-2 space-y-3">
                    {lessons.map((lesson) => {
                      const availability = availabilityFor(catalog, lesson, met);
                      const ssw = catalog.competencies
                        .filter(
                          (c) =>
                            lesson.competencyIds.includes(c.id) && c.sswLevel,
                        )
                        .map((c) => sswLevelLabel[c.sswLevel!]);
                      return (
                        <li
                          key={lesson.id}
                          className="rounded-xl border border-line p-4"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <Link
                              href={`/learn/${lessonSlug(lesson.id)}`}
                              className="min-h-11 font-semibold underline"
                            >
                              {lesson.title}
                            </Link>
                            <span className="text-sm text-ink-muted">
                              ~{lesson.estimatedMinutes} min
                            </span>
                          </div>
                          <p className="mt-1 text-sm text-ink-muted">
                            {lesson.summary}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-2">
                            <StatusBadge status={lesson.status} />
                            <ProgressBadge
                              status={statuses.get(lesson.id) ?? "not_started"}
                            />
                            <Tag>
                              {availability.state === "ready"
                                ? "Ready"
                                : "Suggested after earlier lessons"}
                            </Tag>
                            {ssw.length > 0 && (
                              <Tag>SSW preview · {ssw.join(", ")}</Tag>
                            )}
                          </div>
                          {availability.state !== "ready" && (
                            <p className="mt-2 text-sm text-ink-muted">
                              {availability.reason}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
