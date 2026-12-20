"use client";

import { useState, useTransition } from "react";
import { submitClaimAction, type GameResult } from "@/app/(app)/games/actions";
import type { Claim } from "@/modules/games/rounds";

function ClaimCard({ claim, index }: { claim: Claim; index: number }) {
  const [result, setResult] = useState<GameResult | null>(null);
  const [pending, start] = useTransition();
  const answered = result?.ok === true;

  function say(says: "right" | "mistake") {
    start(async () => setResult(await submitClaimAction({ token: claim.token, says })));
  }
  const j = (jp: boolean) => (jp ? "jp" : "");
  return (
    <li className="rounded-xl border border-line bg-surface-2 p-4">
      <p className="text-sm text-ink-muted">Claim {index + 1}</p>
      <p className="my-2 text-xl">
        <span lang={claim.clueJapanese ? "ja" : undefined} className={j(claim.clueJapanese)}>{claim.clue}</span>
        {" goes with "}
        <span lang={claim.shownJapanese ? "ja" : undefined} className={j(claim.shownJapanese)}>“{claim.shown}”</span>
      </p>
      {!answered && (
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={pending} onClick={() => say("right")} className="min-h-11 rounded-xl border border-line bg-surface px-4 py-2 font-semibold">
            ✔ This is right
          </button>
          <button type="button" disabled={pending} onClick={() => say("mistake")} className="min-h-11 rounded-xl border border-line bg-surface px-4 py-2 font-semibold">
            ✖ There is a mistake
          </button>
        </div>
      )}
      <div aria-live="polite" className="mt-2 text-sm">
        {result?.ok === false && <p className="rounded-lg bg-danger-bg p-3 text-danger-ink">✖ {result.message}</p>}
        {result?.ok === true && (
          <p className={`rounded-lg p-3 ${result.correct ? "bg-success-bg text-success-ink" : "bg-warning-bg text-warning-ink"}`}>
            {result.correct ? "✔ Good catch. " : "✖ Not quite. "}
            {result.explanation}
          </p>
        )}
      </div>
    </li>
  );
}

export function DetectiveGame({ claims }: { claims: Claim[] }) {
  return (
    <ol className="space-y-3">
      {claims.map((c, i) => (
        <ClaimCard key={c.token} claim={c} index={i} />
      ))}
    </ol>
  );
}
