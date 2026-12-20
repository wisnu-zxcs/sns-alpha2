"use client";

import { useState, useTransition } from "react";
import { submitPairAction } from "@/app/(app)/games/actions";
import type { MatchClue, MatchTile } from "@/modules/games/rounds";

/** Kotoba Quest: pick a clue, then the tile it goes with. Answers stay on the server. */
export function MatchGame({ clues, tiles }: { clues: MatchClue[]; tiles: MatchTile[] }) {
  const [clue, setClue] = useState<string | null>(null);
  const [done, setDone] = useState<Record<string, string>>({}); // clue token -> tile token
  const [firstTry, setFirstTry] = useState(0);
  const [missed, setMissed] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState<string>("");
  const [pending, start] = useTransition();
  const usedTiles = new Set(Object.values(done));
  const finished = Object.keys(done).length === clues.length;

  function pick(tile: MatchTile) {
    if (!clue || pending) return;
    const current = clue;
    start(async () => {
      const r = await submitPairAction({ clue: current, tile: tile.token });
      if (!r.ok) return setMessage(`✖ ${r.message}`);
      if (r.correct) {
        setDone((d) => ({ ...d, [current]: tile.token }));
        if (!missed.has(current)) setFirstTry((n) => n + 1);
        setClue(null);
        setMessage(`✔ ${r.explanation}`);
      } else {
        setMissed((m) => new Set(m).add(current));
        setMessage("✖ Not a match. Try another tile.");
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <ul className="space-y-2" aria-label="Clues">
          {clues.map((c) => {
            const matched = c.token in done;
            return (
              <li key={c.token}>
                <button
                  type="button"
                  disabled={matched || pending}
                  aria-pressed={clue === c.token}
                  onClick={() => setClue(c.token)}
                  className={`min-h-11 w-full rounded-xl border px-3 py-2 text-left text-xl ${
                    clue === c.token ? "border-primary bg-info-bg" : "border-line bg-surface"
                  } disabled:opacity-60`}
                >
                  <span lang={c.japanese ? "ja" : undefined} className={c.japanese ? "jp" : ""}>{c.text}</span>
                  {matched && <span className="ml-2 text-sm text-success-ink">✔ matched</span>}
                </button>
              </li>
            );
          })}
        </ul>
        <ul className="space-y-2" aria-label="Answers">
          {tiles.map((t) => (
            <li key={t.token}>
              <button
                type="button"
                disabled={!clue || usedTiles.has(t.token) || pending}
                onClick={() => pick(t)}
                className="min-h-11 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-left text-xl disabled:opacity-50"
              >
                <span lang={t.japanese ? "ja" : undefined} className={t.japanese ? "jp" : ""}>{t.text}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p aria-live="polite" className="min-h-6 text-sm">
        {message || (clue ? "Now choose the matching tile." : "Choose a clue on the left.")}
      </p>
      {finished && (
        <p className="rounded-xl bg-success-bg p-3 text-success-ink">
          Round complete: {firstTry} of {clues.length} matched on the first try.
        </p>
      )}
    </div>
  );
}
