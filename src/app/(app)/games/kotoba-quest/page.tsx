import type { Metadata } from "next";
import Link from "next/link";
import { MatchGame } from "@/components/learning/match-game";
import { requireOwner } from "@/lib/auth/owner";
import { sealSecret } from "@/lib/env";
import { gameBandInfo, isGameBand, MIN_POOL, poolMessage } from "@/modules/games/pool";
import { buildMatchRound, newSeed } from "@/modules/games/rounds";
import { getGamePool } from "@/modules/games/service";

export const metadata: Metadata = { title: "Kotoba Quest" };
export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ band?: string; lesson?: string; s?: string }> };

export default async function Page({ searchParams }: Props) {
  const q = await searchParams;
  const band = isGameBand(q.band) ? q.band : "familiar";
  const lessonId = q.lesson && /^lesson\.[a-z0-9-]+$/.test(q.lesson) ? q.lesson : null;
  const seed = q.s && /^[a-z0-9]{4,12}$/.test(q.s) ? q.s : newSeed();
  const owner = await requireOwner();
  const pool = await getGamePool(owner.id, band, lessonId);
  const round = pool.length >= MIN_POOL ? buildMatchRound(pool, seed, sealSecret()) : null;
  const lessonQs = lessonId ? `&lesson=${lessonId}` : "";

  return (
    <div className="space-y-5">
      <nav aria-label="Breadcrumb" className="text-sm text-ink-muted">
        <Link className="underline" href="/games">Game Zone</Link> / Kotoba Quest
      </nav>
      <header>
        <h1 className="font-serif text-3xl font-semibold">Kotoba Quest</h1>
        <p className="text-ink-muted">
          {gameBandInfo[band].label}: {gameBandInfo[band].description}
          {lessonId ? " Limited to one lesson." : ""}
        </p>
      </header>
      {round ? (
        <>
          <MatchGame clues={round.clues} tiles={round.tiles} />
          <Link
            href={`/games/kotoba-quest?band=${band}${lessonQs}&s=${newSeed()}`}
            className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface-2 px-4 py-2 font-semibold hover:bg-line"
          >
            New round
          </Link>
        </>
      ) : (
        <p className="rounded-2xl border border-line bg-surface p-5 text-sm">
          {poolMessage(band, pool.length) || "Not enough different items to build a clear round."}{" "}
          <Link className="underline" href="/learn">Open a lesson</Link>
        </p>
      )}
    </div>
  );
}
