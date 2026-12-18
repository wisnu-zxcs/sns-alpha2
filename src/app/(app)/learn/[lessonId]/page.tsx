import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ItemCard } from "@/components/learning/item-card";
import { Jp } from "@/components/learning/jp-text";
import { StatusBadge, Tag } from "@/components/learning/status-badge";
import { catalog } from "@/content/curriculum";
import { requireOwner } from "@/lib/auth/owner";
import {
  availabilityFor,
  findLesson,
  lessonCompetencies,
  lessonItems,
} from "@/modules/curriculum/queries";
import { contentStatusInfo } from "@/modules/curriculum/schema";
import { lessonIdFromSlug, lessonSlug } from "@/modules/curriculum/slug";
import { getSettings } from "@/modules/settings/service";

type Props = { params: Promise<{ lessonId: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lessonId } = await params;
  const lesson = findLesson(catalog, lessonIdFromSlug(lessonId));
  return { title: lesson ? lesson.title : "Lesson" };
}

export default async function LessonPage({ params }: Props) {
  const { lessonId } = await params;
  const lesson = findLesson(catalog, lessonIdFromSlug(lessonId));
  if (!lesson) notFound();

  const owner = await requireOwner();
  const settings = await getSettings(owner.id);

  const items = lessonItems(catalog, lesson.id);
  const taught = lessonCompetencies(catalog, lesson);
  const availability = availabilityFor(catalog, lesson);
  const next = catalog.lessons
    .filter((l) => l.unitId === lesson.unitId && l.order > lesson.order)
    .sort((a, b) => a.order - b.order)[0];
  const info = contentStatusInfo[lesson.status];

  return (
    <article className="space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
        <Link className="underline" href="/learn">
          Learn
        </Link>{" "}
        / {lesson.title}
      </nav>

      <header className="space-y-2">
        {lesson.titleJa && (
          <p className="text-ink-muted">
            <Jp>{lesson.titleJa}</Jp>
          </p>
        )}
        <h1 className="font-serif text-3xl font-semibold">{lesson.title}</h1>
        <p className="text-ink-muted">{lesson.summary}</p>
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={lesson.status} />
          <Tag>~{lesson.estimatedMinutes} min</Tag>
          {lesson.levelTags.map((t) => (
            <Tag key={t}>{t}</Tag>
          ))}
          {lesson.sswTags.map((t) => (
            <Tag key={t}>SSW: {t}</Tag>
          ))}
        </div>
      </header>

      {lesson.status !== "verified" && (
        <div
          role="note"
          className="rounded-2xl border border-line bg-warning-bg p-4 text-sm text-warning-ink"
        >
          <p className="font-semibold">
            {info.icon} {info.label} content
          </p>
          <p>{info.description}</p>
        </div>
      )}

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-2 font-serif text-lg font-semibold">
          What you will be able to do
        </h2>
        <ul className="list-inside list-disc space-y-1 text-sm">
          {lesson.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
        <h3 className="mb-1 mt-4 text-sm font-semibold text-ink-muted">
          Skills this develops
        </h3>
        <ul className="text-sm">
          {taught.map((c) => (
            <li key={c.id}>{c.title}</li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="mb-2 font-serif text-lg font-semibold">
          Before you start
        </h2>
        <p className="text-sm">{availability.reason}</p>
        {availability.prerequisites.length > 0 && (
          <ul className="mt-2 list-inside list-disc text-sm text-ink-muted">
            {availability.prerequisites.map((p) => (
              <li key={p.id}>
                {p.title} · not yet demonstrated (progress tracking starts in
                Phase 2)
              </li>
            ))}
          </ul>
        )}
      </section>

      {lesson.sections.map((s) => (
        <section key={s.heading} className="space-y-2">
          <h2 className="font-serif text-xl font-semibold">{s.heading}</h2>
          {s.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </section>
      ))}

      <section aria-labelledby="items" className="space-y-3">
        <h2 id="items" className="font-serif text-xl font-semibold">
          Study items
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              showFurigana={settings.showFurigana}
              showRomaji={settings.showRomaji}
            />
          ))}
        </ul>
        <p className="text-sm text-ink-muted">
          Romaji and furigana follow your Settings. SNS has no audio yet, so
          sounds are described in words only.
        </p>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5 text-sm">
        <h2 className="mb-1 font-serif text-lg font-semibold">Next step</h2>
        <p>{lesson.nextStep}</p>
        {next && (
          <p className="mt-2">
            <Link
              className="inline-flex min-h-11 items-center underline"
              href={`/learn/${lessonSlug(next.id)}`}
            >
              Next lesson: {next.title}
            </Link>
          </p>
        )}
        <p className="mt-2 text-ink-muted">
          Exercises and saved progress arrive in Phase 2. Nothing you do here
          is recorded yet.
        </p>
      </section>

      <p className="text-xs text-ink-muted">
        Content {lesson.id} · version {lesson.version} · author{" "}
        {lesson.author ?? "unknown"} · reviewer{" "}
        {lesson.reviewer ?? "none yet"} · updated {lesson.updatedOn}
      </p>
    </article>
  );
}
