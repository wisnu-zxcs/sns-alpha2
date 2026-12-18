import type { LearningItem } from "@/modules/curriculum/schema";
import { aiDraft } from "./meta";

type Seed = {
  id: string;
  lessonId: string;
  order: number;
  kind: LearningItem["kind"];
  text: string;
  romaji: string;
  meaning: string;
  competencyId: string;
  usageNote?: string;
  alternateWriting?: LearningItem["alternateWriting"];
  sswTags?: string[];
};

function item(seed: Seed): LearningItem {
  return {
    ...aiDraft,
    id: seed.id,
    lessonId: seed.lessonId,
    order: seed.order,
    kind: seed.kind,
    text: seed.text,
    reading: seed.text.replace(/\s+/g, ""),
    romaji: seed.romaji,
    meaning: seed.meaning,
    usageNote: seed.usageNote ?? null,
    alternateWriting: seed.alternateWriting ?? null,
    competencyIds: [seed.competencyId],
    sswTags: seed.sswTags ?? [],
  };
}

const vowels = "comp.kana.hira-vowels";
const kRow = "comp.kana.hira-k-row";
const firstWords = "comp.vocab.first-kana-words";

export const items: LearningItem[] = [
  // Lesson 1: vowels
  item({ id: "item.kana.a", lessonId: "lesson.hira-vowels", order: 1, kind: "kana", text: "あ", romaji: "a", meaning: "the sound \"a\"", competencyId: vowels }),
  item({ id: "item.kana.i", lessonId: "lesson.hira-vowels", order: 2, kind: "kana", text: "い", romaji: "i", meaning: "the sound \"i\"", competencyId: vowels }),
  item({ id: "item.kana.u", lessonId: "lesson.hira-vowels", order: 3, kind: "kana", text: "う", romaji: "u", meaning: "the sound \"u\"", competencyId: vowels }),
  item({ id: "item.kana.e", lessonId: "lesson.hira-vowels", order: 4, kind: "kana", text: "え", romaji: "e", meaning: "the sound \"e\"", competencyId: vowels }),
  item({ id: "item.kana.o", lessonId: "lesson.hira-vowels", order: 5, kind: "kana", text: "お", romaji: "o", meaning: "the sound \"o\"", competencyId: vowels }),

  // Lesson 2: K-row
  item({ id: "item.kana.ka", lessonId: "lesson.hira-k-row", order: 1, kind: "kana", text: "か", romaji: "ka", meaning: "the sound \"ka\"", competencyId: kRow }),
  item({ id: "item.kana.ki", lessonId: "lesson.hira-k-row", order: 2, kind: "kana", text: "き", romaji: "ki", meaning: "the sound \"ki\"", competencyId: kRow }),
  item({ id: "item.kana.ku", lessonId: "lesson.hira-k-row", order: 3, kind: "kana", text: "く", romaji: "ku", meaning: "the sound \"ku\"", competencyId: kRow }),
  item({ id: "item.kana.ke", lessonId: "lesson.hira-k-row", order: 4, kind: "kana", text: "け", romaji: "ke", meaning: "the sound \"ke\"", competencyId: kRow }),
  item({ id: "item.kana.ko", lessonId: "lesson.hira-k-row", order: 5, kind: "kana", text: "こ", romaji: "ko", meaning: "the sound \"ko\"", competencyId: kRow }),

  // Lesson 3: first words (only the ten kana above)
  item({ id: "item.word.ai", lessonId: "lesson.first-words", order: 1, kind: "word", text: "あい", romaji: "ai", meaning: "love; affection", competencyId: firstWords }),
  item({ id: "item.word.ie", lessonId: "lesson.first-words", order: 2, kind: "word", text: "いえ", romaji: "ie", meaning: "house; home", competencyId: firstWords }),
  item({ id: "item.word.ue", lessonId: "lesson.first-words", order: 3, kind: "word", text: "うえ", romaji: "ue", meaning: "above; top", competencyId: firstWords }),
  item({ id: "item.word.kao", lessonId: "lesson.first-words", order: 4, kind: "word", text: "かお", romaji: "kao", meaning: "face", competencyId: firstWords }),
  item({ id: "item.word.ika", lessonId: "lesson.first-words", order: 5, kind: "word", text: "いか", romaji: "ika", meaning: "squid", competencyId: firstWords }),
  item({ id: "item.word.aki", lessonId: "lesson.first-words", order: 6, kind: "word", text: "あき", romaji: "aki", meaning: "autumn", competencyId: firstWords }),
  item({
    id: "item.word.eki",
    lessonId: "lesson.first-words",
    order: 7,
    kind: "word",
    text: "えき",
    romaji: "eki",
    meaning: "station",
    competencyId: firstWords,
    usageNote: "In everyday writing this is usually the kanji 駅. Kanji comes in a later stage.",
  }),
  item({
    id: "item.word.akai",
    lessonId: "lesson.first-words",
    order: 8,
    kind: "word",
    text: "あかい",
    romaji: "akai",
    meaning: "red",
    competencyId: firstWords,
    usageNote: "A describing word (い-adjective): it can describe a noun, as in あかい いえ, \"a red house\".",
  }),

  // Lesson 4: hygiene phrase (SSW introduction)
  item({
    id: "item.phrase.te-o-araimasu",
    lessonId: "lesson.handwash-intro",
    order: 1,
    kind: "phrase",
    text: "てを あらいます",
    romaji: "te o araimasu",
    meaning: "(I) wash my hands.",
    competencyId: "comp.ssw.handwash-phrase",
    usageNote:
      "Learn this as one whole phrase for now. The kana in it (て, を, ら, ま, す) are introduced in later lessons.",
    alternateWriting: {
      ruby: [
        { base: "手", reading: "て" },
        { base: "を" },
        { base: "洗", reading: "あら" },
        { base: "います" },
      ],
    },
    sswTags: ["hygiene"],
  }),
];
