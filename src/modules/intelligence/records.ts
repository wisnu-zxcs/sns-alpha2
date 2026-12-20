/** One saved answer, as the intelligence modules see it. */
export type ResponseRecord = {
  questionId: string;
  itemId: string;
  selectedItemId: string;
  lessonId: string;
  kind: "sound" | "character" | "meaning";
  isCorrect: boolean;
  at: Date;
  source: "practice" | "review";
};

export const byTime = (a: { at: Date }, b: { at: Date }) =>
  a.at.getTime() - b.at.getTime();

/** Timezone used to group activity into days until a setting exists. */
export const displayTimeZone = "Asia/Tokyo";

export function dayKey(d: Date, timeZone: string = displayTimeZone): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}
