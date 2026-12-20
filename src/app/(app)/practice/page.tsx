import type { Metadata } from "next";
import Link from "next/link";
import { Practice } from "@/components/learning/practice";
import { requireOwner } from "@/lib/auth/owner";
import { toPublicQuestion } from "@/modules/learning/questions";
import { getPracticeSession } from "@/modules/intelligence/service";

export const metadata: Metadata = { title: "Practice" };
export const dynamic = "force-dynamic";

export default async function PracticePage() {
  const owner = await requireOwner();
  const { items, eligibleLessons } = await getPracticeSession(owner.id);

  return (
    <div className="space-y-6">
      <header>
        <p lang="ja" className="jp text-sm text-ink-muted">練習</p>
        <h1 className="font-serif text-3xl font-semibold">Practice</h1>
        <p className="text-ink-muted">
          A mixed session built from your own answers. It favours skills that
          are due or weak, avoids repeating the same item, and keeps a little
          of what you already know fresh. Each question says why it is here.
        </p>
      </header>

      {items.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-5 text-sm">
          {eligibleLessons === 0
            ? "Practice draws from lessons you have started. "
            : "There are no questions to choose from yet. "}
          <Link className="underline" href="/learn">
            Open a lesson
          </Link>{" "}
          to begin.
        </p>
      ) : (
        <>
          <Practice
            questions={items.map((i) => toPublicQuestion(i.question))}
            stats={{}}
            reasons={Object.fromEntries(items.map((i) => [i.question.id, i.pick.why]))}
          />
          <p className="text-xs text-ink-muted">
            Difficulty only changes which questions are offered (for example
            recognition questions first when a skill is going badly). It never
            changes how an answer is marked. Reload for a fresh session after
            answering.
          </p>
        </>
      )}
    </div>
  );
}
