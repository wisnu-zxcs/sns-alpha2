"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import {
  rateReviewAction,
  submitReviewAnswerAction,
  type ReviewAnswerResult,
} from "@/app/(app)/review/actions";
import type { PublicQuestion } from "@/modules/learning/questions";

type Confidence = "hard" | "good" | "easy";

export function ReviewSession({
  questions,
  manual,
}: {
  questions: PublicQuestion[];
  manual: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<ReviewAnswerResult | null>(null);
  const [rated, setRated] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [pending, start] = useTransition();

  const done = index >= questions.length;
  const q = questions[index];

  function check() {
    if (!selected || !q) return;
    start(async () => {
      const r = await submitReviewAnswerAction({ questionId: q.id, optionId: selected });
      setResult(r);
      if (r.ok && r.correct) setCorrectCount((n) => n + 1);
    });
  }

  function rate(c: Confidence) {
    if (!result?.ok) return;
    start(async () => {
      const r = await rateReviewAction({ responseId: result.responseId, confidence: c });
      setRated(r.ok ? `Next review ${r.nextDue}.` : r.message);
    });
  }

  function next() {
    setIndex((i) => i + 1);
    setSelected(null);
    setResult(null);
    setRated(null);
  }

  if (done) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-serif text-xl font-semibold">Session finished</h2>
        <p className="mt-1 text-sm">
          {correctCount} of {questions.length} answered correctly.
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          Forgotten items come back soon; remembered ones return after a longer
          gap. Your schedule is saved.
        </p>
        <p className="mt-3">
          <Link className="inline-flex min-h-11 items-center underline" href="/review">
            Back to Review
          </Link>
        </p>
      </div>
    );
  }

  const answered = result?.ok === true;
  return (
    <div className="space-y-4 rounded-2xl border border-line bg-surface p-5">
      <p className="text-sm text-ink-muted">
        {manual ? "Review anyway" : "Due review"} · question {index + 1} of{" "}
        {questions.length}
      </p>
      <fieldset disabled={answered || pending} className="space-y-3">
        <legend className="text-sm text-ink-muted">{q.prompt}</legend>
        {q.promptJa && (
          <p className="text-4xl" lang="ja">
            <span className="jp">{q.promptJa}</span>
          </p>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          {q.options.map((o) => (
            <label
              key={`${q.id}-${o.id}`}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface-2 px-3 py-2"
            >
              <input
                type="radio"
                name={`review-${q.id}`}
                value={o.id}
                checked={selected === o.id}
                onChange={() => setSelected(o.id)}
                className="size-5 accent-[var(--primary)]"
              />
              <span lang={o.japanese ? "ja" : undefined} className={o.japanese ? "jp text-xl" : ""}>
                {o.text}
              </span>
            </label>
          ))}
        </div>
        {!answered && (
          <button
            type="button"
            onClick={check}
            disabled={!selected || pending}
            className="min-h-11 rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Checking…" : "Check answer"}
          </button>
        )}
      </fieldset>

      <div aria-live="polite" className="space-y-3 text-sm">
        {result?.ok === false && (
          <p className="rounded-lg bg-danger-bg p-3 text-danger-ink">✖ {result.message}</p>
        )}
        {result?.ok === true && (
          <>
            <p
              className={`rounded-lg p-3 ${result.correct ? "bg-success-bg text-success-ink" : "bg-warning-bg text-warning-ink"}`}
            >
              {result.correct ? "✔ Correct. " : "✖ Not quite. "}
              {result.explanation}
              {result.scheduled && result.nextDue
                ? ` Next review ${result.nextDue}.`
                : " This item was not due, so its schedule did not change."}
            </p>
            {result.correct && result.scheduled && !rated && (
              <div>
                <p className="mb-2 text-ink-muted">
                  Optional: how did that feel? This tunes the next gap.
                </p>
                <div className="flex flex-wrap gap-2">
                  {(["hard", "good", "easy"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => rate(c)}
                      disabled={pending}
                      className="min-h-11 rounded-xl border border-line bg-surface-2 px-4 py-2 font-semibold capitalize hover:bg-line"
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {rated && <p className="text-ink-muted">{rated}</p>}
            <button
              type="button"
              onClick={next}
              className="min-h-11 rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary hover:bg-primary-hover"
            >
              {index + 1 < questions.length ? "Next question" : "Finish"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
