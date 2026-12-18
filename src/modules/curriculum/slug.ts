/** URL slug for a lesson: "lesson.hira-vowels" <-> "hira-vowels". */
export const lessonSlug = (id: string) => id.replace(/^lesson\./, "");
export const lessonIdFromSlug = (slug: string) => `lesson.${slug}`;
