"use client";

import { useState, useTransition } from "react";
import { submitAnswerAction, type AnswerResult } from "@/app/(app)/learn/actions";
import type { PublicQuestion } from "@/modules/learning/questions";

type Stats = Record<string, { attempts: number; everCorrect: boolean }>;

function QuestionCard({
  question,
  index,
  stats,
  reason,
}: {
  question: PublicQuestion;
  index: number;
  stats?: { attempts: number; everCorrect: boolean };
  reason?: string;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [pending, start] = useTransition();
  const name = `q-${question.id}`;
  const solved = result?.ok === true && result.correct;

  function submit() {
    if (!selected) return;
    start(async () => {
      setResult(await submitAnswerAction({ questionId: question.id, optionId: selected }));
    });
  }

  return (
    <li className="rounded-xl border border-line bg-surface-2 p-4">
      <fieldset disabled={solved || pending} className="space-y-3">
        <legend className="mb-1 w-full text-sm text-ink-muted">
          Question {index + 1}. {question.prompt}
        </legend>
        {reason && (
          <p className="text-xs font-semibold text-ink-muted">Why this question: {reason}</p>
        )}
        {question.promptJa && (
          <p className="text-3xl" lang="ja">
            <span className="jp">{question.promptJa}</span>
          </p>
        )}
        <div className="grid gap-2 sm:grid-cols-2">
          {question.options.map((o) => (
            <label
              key={o.id}
              className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2"
            >
              <input
                type="radio"
                name={name}
                value={o.id}
                checked={selected === o.id}
                onChange={() => {
                  setSelected(o.id);
                  if (result && !solved) setResult(null);
                }}
                className="size-5 accent-[var(--primary)]"
              />
              <span lang={o.japanese ? "ja" : undefined} className={o.japanese ? "jp text-xl" : ""}>
                {o.text}
              </span>
            </label>
          ))}
        </div>
        {!solved && (
          <button
            type="button"
            onClick={submit}
            disabled={!selected || pending}
            className="min-h-11 rounded-xl bg-primary px-4 py-2 font-semibold text-on-primary hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Checking…" : "Check answer"}
          </button>
        )}
      </fieldset>

      <div aria-live="polite" className="mt-3 text-sm">
        {result?.ok === false && (
          <p className="rounded-lg bg-danger-bg p-3 text-danger-ink">
            ✖ {result.message}
          </p>
        )}
        {result?.ok === true && result.correct && (
          <p className="rounded-lg bg-success-bg p-3 text-success-ink">
            ✔ Correct. {result.explanation}
          </p>
        )}
        {result?.ok === true && !result.correct && (
          <p className="rounded-lg bg-warning-bg p-3 text-warning-ink">
            ✖ Not quite. {result.explanation} Choose again to retry; each
            attempt is saved as evidence.
          </p>
        )}
        {!result && stats && (
          <p className="text-ink-muted">
            Earlier: {stats.attempts} {stats.attempts === 1 ? "attempt" : "attempts"}
            {stats.everCorrect ? ", answered correctly before." : ", not yet correct."}
          </p>
        )}
      </div>
    </li>
  );
}

export function Practice({
  questions,
  stats,
  reasons,
}: {
  questions: PublicQuestion[];
  stats: Stats;
  /** Optional: why each question was chosen, keyed by question id. */
  reasons?: Record<string, string>;
}) {
  return (
    <ol className="space-y-3">
      {questions.map((q, i) => (
        <QuestionCard key={q.id} question={q} index={i} stats={stats[q.id]} reason={reasons?.[q.id]} />
      ))}
    </ol>
  );
}
