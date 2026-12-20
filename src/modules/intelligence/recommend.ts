import type { Catalog } from "@/modules/curriculum/schema";
import { evaluateLesson } from "@/modules/curriculum/availability";
import { lessonsTeaching } from "@/modules/curriculum/queries";
import { lessonSlug } from "@/modules/curriculum/slug";
import type { LessonStatus } from "@/modules/learning/service";
import { isMet, type CompetencyState } from "./mastery";
import type { Weakness } from "./weakness";

/**
 * Explainable next actions (specification 4.8, 5.4). Every recommendation
 * carries a plain-language reason. Rules, not scores: the order is fixed by
 * priority, and the reason names the evidence that triggered it.
 */

export type Recommendation = {
  id: string;
  priority: number;
  title: string;
  reason: string;
  href: string;
  cta: string;
};

export type RecommendInput = {
  catalog: Catalog;
  states: ReadonlyMap<string, CompetencyState>;
  weaknesses: ReadonlyMap<string, Weakness>;
  lessonStatuses: ReadonlyMap<string, LessonStatus>;
  dueReviews: number;
  totalAnswers: number;
};

const lessonHref = (id: string) => `/learn/${lessonSlug(id)}`;

export function recommend(input: RecommendInput): Recommendation[] {
  const { catalog, states, weaknesses, lessonStatuses, dueReviews, totalAnswers } = input;
  const out: Recommendation[] = [];
  const title = (id: string) => catalog.competencies.find((c) => c.id === id)?.title ?? id;

  if (dueReviews > 0)
    out.push({
      id: "due-reviews",
      priority: 100,
      title: `Review ${dueReviews} due ${dueReviews === 1 ? "question" : "questions"}`,
      reason: "Reviewing on time is what keeps earlier learning from fading.",
      href: "/review",
      cta: "Start review",
    });

  const attention = [...weaknesses]
    .filter(([, w]) => w.level === "attention")
    .sort((a, b) => b[1].signals.length - a[1].signals.length);
  if (attention.length > 0) {
    const [id, w] = attention[0];
    out.push({
      id: `weak-${id}`,
      priority: 80,
      title: `Practise: ${title(id)}`,
      reason: w.signals.filter((s) => s.id !== "overdue_reviews").map((s) => s.text).join(" "),
      href: "/practice",
      cta: "Open practice",
    });
  }

  const lessons = [...catalog.lessons].sort((a, b) => a.order - b.order);
  const met = new Set([...states].filter(([, s]) => isMet(s.status)).map(([id]) => id));
  const status = (id: string) => lessonStatuses.get(id) ?? "not_started";

  const inProgress = lessons.find((l) => status(l.id) === "in_progress");
  const nextNew = lessons.find((l) => status(l.id) === "not_started");

  if (nextNew) {
    const av = evaluateLesson(nextNew, catalog.competencies, met);
    if (av.state === "suggested_after" && av.unmet.length > 0) {
      const target = av.unmet[0];
      const teacher = lessonsTeaching(catalog, target.id).find((l) => l.id !== nextNew.id);
      if (teacher)
        out.push({
          id: `prereq-${target.id}`,
          priority: 70,
          title: `Build "${target.title}" first`,
          reason: `"${nextNew.title}" suggests it first, and it has not been demonstrated yet. This is advice, not a lock.`,
          href: lessonHref(teacher.id),
          cta: "Open lesson",
        });
    }
  }

  if (inProgress)
    out.push({
      id: `continue-${inProgress.id}`,
      priority: 60,
      title: `Continue: ${inProgress.title}`,
      reason: "You started this lesson and have not marked it complete.",
      href: lessonHref(inProgress.id),
      cta: "Continue lesson",
    });

  if (nextNew) {
    const av = evaluateLesson(nextNew, catalog.competencies, met);
    if (av.state === "ready")
      out.push({
        id: `next-${nextNew.id}`,
        priority: totalAnswers === 0 ? 90 : 50,
        title: totalAnswers === 0 ? `Start with: ${nextNew.title}` : `Next lesson: ${nextNew.title}`,
        reason:
          totalAnswers === 0
            ? "There is no evidence yet. Answering practice questions is what lets this page give advice."
            : av.reason,
        href: lessonHref(nextNew.id),
        cta: "Open lesson",
      });
  }

  const polishing = [...states]
    .filter(([, s]) => s.status === "proficient")
    .map(([id]) => id);
  if (polishing.length > 0)
    out.push({
      id: "polish",
      priority: 30,
      title: `Polish ${polishing.length} ${polishing.length === 1 ? "skill" : "skills"} towards mastery`,
      reason:
        "These are proficient. Mastery also needs a correct review after a gap, so reviewing them when due is enough.",
      href: "/practice",
      cta: "Open practice",
    });

  return out.sort((a, b) => b.priority - a.priority);
}
