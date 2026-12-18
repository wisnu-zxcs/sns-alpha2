import type { Lesson } from "@/modules/curriculum/schema";
import { aiDraft } from "./meta";

const pronunciationNote =
  "The English sounds given are only approximate guides. SNS has no audio yet, so listen to a Japanese speaker when you can.";

export const lessons: Lesson[] = [
  {
    ...aiDraft,
    id: "lesson.hira-vowels",
    unitId: "unit.hira-basics",
    order: 1,
    title: "The five vowels",
    titleJa: "あ い う え お",
    summary: "Meet the five vowel sounds and the hiragana that write them.",
    objectives: [
      "Recognise あ, い, う, え, and お.",
      "Connect each character with its sound: a, i, u, e, o.",
    ],
    competencyIds: ["comp.kana.hira-vowels"],
    sections: [
      {
        heading: "Five vowel sounds",
        paragraphs: [
          "Japanese is written with hiragana, katakana, and kanji. We start with hiragana, where each character stands for one short sound.",
          "Japanese has five vowel sounds: a, i, u, e, o. Each one is written with a single hiragana character and is pronounced the same way every time.",
          pronunciationNote,
        ],
      },
      {
        heading: "Keep each vowel short and steady",
        paragraphs: [
          "Roughly: あ sounds like \"ah\", い like \"ee\", う like \"oo\" (with relaxed lips), え like \"eh\", and お like \"oh\".",
          "Unlike many English vowels, Japanese vowels do not glide into another sound. Say each one cleanly and keep it steady.",
        ],
      },
    ],
    estimatedMinutes: 10,
    levelTags: ["foundations"],
    sswTags: [],
    nextStep: "Continue with the K-row (か き く け こ).",
  },
  {
    ...aiDraft,
    id: "lesson.hira-k-row",
    unitId: "unit.hira-basics",
    order: 2,
    title: "The K-row",
    titleJa: "か き く け こ",
    summary: "Add a \"k\" sound before each vowel.",
    objectives: [
      "Recognise か, き, く, け, and こ.",
      "Read them as ka, ki, ku, ke, ko.",
    ],
    competencyIds: ["comp.kana.hira-k-row"],
    sections: [
      {
        heading: "A consonant and a vowel together",
        paragraphs: [
          "Most hiragana stand for a consonant plus a vowel. The K-row puts a \"k\" in front of each vowel you already know: ka, ki, ku, ke, ko.",
          "The vowels keep the same order as before: a, i, u, e, o. Learning the pattern makes the next rows easier.",
          pronunciationNote,
        ],
      },
    ],
    estimatedMinutes: 10,
    levelTags: ["foundations"],
    sswTags: [],
    nextStep: "Read your first real words in the next lesson.",
  },
  {
    ...aiDraft,
    id: "lesson.first-words",
    unitId: "unit.hira-basics",
    order: 3,
    title: "Your first words",
    titleJa: "はじめての ことば",
    summary: "Read short words using only the ten hiragana you know.",
    objectives: [
      "Read short words made from the ten known characters.",
      "Match each word to its meaning.",
    ],
    competencyIds: ["comp.vocab.first-kana-words"],
    sections: [
      {
        heading: "Real words already",
        paragraphs: [
          "With only ten characters you can already read real Japanese words. Each character is one beat, so say them evenly: a-ki, e-ki, ka-o.",
          "Many of these words are usually written with kanji in everyday life. That comes later; for now, hiragana is enough.",
        ],
      },
    ],
    estimatedMinutes: 15,
    levelTags: ["foundations"],
    sswTags: [],
    nextStep: "Take a first look at a workplace phrase in the next unit.",
  },
  {
    ...aiDraft,
    id: "lesson.handwash-intro",
    unitId: "unit.hygiene-intro",
    order: 1,
    title: "A phrase to recognise: washing hands",
    titleJa: "てを あらいます",
    summary:
      "Recognise one short hygiene phrase as a whole. This is a gentle first look at workplace Japanese.",
    objectives: [
      "Recognise てを あらいます.",
      "Know that it means \"(I) wash my hands.\"",
    ],
    competencyIds: ["comp.ssw.handwash-phrase"],
    sections: [
      {
        heading: "Language first, workplace second",
        paragraphs: [
          "SNS introduces workplace language in small steps alongside general Japanese. This lesson is about recognising one phrase, not building sentences yet.",
          "Hygiene is an important theme in food manufacturing. Specific workplace rules and procedures are not covered here; they are added later using reviewed source material.",
        ],
      },
      {
        heading: "What is inside the phrase",
        paragraphs: [
          "て means \"hand\". を is a small word that marks what the action is done to; in this use it is pronounced \"o\".",
          "あらいます means \"wash\" in a polite form. You do not need the grammar yet; treat the phrase as one piece.",
          "Later you will see it written with kanji and furigana (the small reading aids above kanji), shown on the card below.",
        ],
      },
    ],
    estimatedMinutes: 10,
    levelTags: ["foundations"],
    sswTags: ["hygiene"],
    nextStep:
      "Later stages build this into longer instructions, such as asking someone to wash their hands before work.",
  },
];
