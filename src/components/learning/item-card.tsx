import type { LearningItem } from "@/modules/curriculum/schema";
import { Jp, Ruby } from "./jp-text";

export function ItemCard({
  item,
  showFurigana,
  showRomaji,
}: {
  item: LearningItem;
  showFurigana: boolean;
  showRomaji: boolean;
}) {
  const big = item.kind === "kana";
  return (
    <li className="rounded-xl border border-line bg-surface-2 p-4">
      <p className={big ? "text-4xl" : "text-2xl"}>
        <Jp>{item.text}</Jp>
      </p>
      {item.alternateWriting && (
        <p className="mt-1 text-sm text-ink-muted">
          Later you will also see it written:{" "}
          <Ruby
            segments={item.alternateWriting.ruby}
            showFurigana={showFurigana}
          />
        </p>
      )}
      {showRomaji && (
        <p className="mt-1 text-sm text-ink-muted">
          <span className="sr-only">Romaji: </span>
          {item.romaji}
        </p>
      )}
      <p className="mt-1 text-sm">{item.meaning}</p>
      {item.usageNote && (
        <p className="mt-1 text-sm text-ink-muted">{item.usageNote}</p>
      )}
    </li>
  );
}
