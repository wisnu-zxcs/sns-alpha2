import type { RubySegment } from "@/modules/curriculum/schema";

/** Japanese text that follows the learner's text-size setting. */
export function Jp({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span lang="ja" className={`jp ${className}`}>
      {children}
    </span>
  );
}

/** Kanji writing with optional furigana (the learner's showFurigana setting). */
export function Ruby({
  segments,
  showFurigana,
}: {
  segments: readonly RubySegment[];
  showFurigana: boolean;
}) {
  return (
    <span lang="ja" className="jp">
      {segments.map((s, i) =>
        s.reading && showFurigana ? (
          <ruby key={i}>
            {s.base}
            <rp>(</rp>
            <rt>{s.reading}</rt>
            <rp>)</rp>
          </ruby>
        ) : (
          <span key={i}>{s.base}</span>
        ),
      )}
    </span>
  );
}
