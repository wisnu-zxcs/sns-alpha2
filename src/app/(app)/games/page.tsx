import type { Metadata } from "next";
import Link from "next/link";
import { masteryConfig } from "@/modules/intelligence/mastery";
import { gameBandInfo, gameBandValues } from "@/modules/games/pool";

export const metadata: Metadata = { title: "Game Zone" };

const games = [
  {
    slug: "kotoba-quest",
    name: "Kotoba Quest",
    ja: "言葉クエスト",
    text: "Match four clues to their readings or meanings. Practises recall of words and kana you have met.",
  },
  {
    slug: "nihongo-detective",
    name: "Nihongo Detective",
    ja: "日本語探偵",
    text: "Read six claims and spot which ones contain a mistake. Practises careful reading.",
  },
] as const;

export default function GamesPage() {
  const share = Math.round(masteryConfig.game.maxShare * 100);
  return (
    <div className="space-y-6">
      <header>
        <p lang="ja" className="jp text-sm text-ink-muted">ゲーム</p>
        <h1 className="font-serif text-3xl font-semibold">Game Zone</h1>
        <p className="text-ink-muted">
          Relaxed practice with material you have already met. Games are
          optional and never unlock or block a lesson.
        </p>
      </header>

      <section className="rounded-2xl border border-line bg-surface p-5 text-sm">
        <h2 className="mb-1 font-serif text-lg font-semibold">How games count</h2>
        <p>
          Game answers are saved as supporting evidence only. They never change
          your review schedule or lesson progress. In your mastery status they
          count for at most {share}% as many answers as your practice and
          review, so grinding a game cannot make a skill look mastered. Each
          skill page says how many game answers counted.
        </p>
      </section>

      <ul className="grid gap-4 sm:grid-cols-2">
        {games.map((g) => (
          <li key={g.slug} className="rounded-2xl border border-line bg-surface p-5">
            <p lang="ja" className="jp text-sm text-ink-muted">{g.ja}</p>
            <h2 className="font-serif text-xl font-semibold">{g.name}</h2>
            <p className="mb-3 text-sm text-ink-muted">{g.text}</p>
            <div className="flex flex-wrap gap-2">
              {gameBandValues.map((b) => (
                <Link
                  key={b}
                  href={`/games/${g.slug}?band=${b}`}
                  title={gameBandInfo[b].description}
                  className="inline-flex min-h-11 items-center rounded-xl border border-line bg-surface-2 px-4 py-2 text-sm font-semibold hover:bg-line"
                >
                  {gameBandInfo[b].label}
                </Link>
              ))}
            </div>
          </li>
        ))}
      </ul>
      <dl className="space-y-1 text-sm text-ink-muted">
        {gameBandValues.map((b) => (
          <div key={b}>
            <dt className="inline font-semibold">{gameBandInfo[b].label}: </dt>
            <dd className="inline">{gameBandInfo[b].description}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
