import type { Competency } from "@/modules/curriculum/schema";
import { aiDraft } from "./meta";

export const competencies: Competency[] = [
  {
    ...aiDraft,
    id: "comp.kana.hira-vowels",
    title: "Hiragana vowels (あ い う え お)",
    group: "kana",
    description:
      "Recognise the five hiragana vowel characters and connect each to its sound.",
    objectives: [
      "Recognise あ, い, う, え, and お.",
      "Say the sounds a, i, u, e, o.",
    ],
    prerequisiteIds: [],
    assessmentMethods: ["structured_practice", "review"],
    sswLevel: null,
  },
  {
    ...aiDraft,
    id: "comp.kana.hira-k-row",
    title: "Hiragana K-row (か き く け こ)",
    group: "kana",
    description:
      "Recognise the five K-row hiragana characters and read them as ka, ki, ku, ke, ko.",
    objectives: [
      "Recognise か, き, く, け, and こ.",
      "Say the sounds ka, ki, ku, ke, ko.",
    ],
    prerequisiteIds: ["comp.kana.hira-vowels"],
    assessmentMethods: ["structured_practice", "review"],
    sswLevel: null,
  },
  {
    ...aiDraft,
    id: "comp.vocab.first-kana-words",
    title: "First words in hiragana",
    group: "vocabulary",
    description:
      "Read and understand short everyday words written only with the hiragana learned so far.",
    objectives: [
      "Read short words made from the ten known characters.",
      "Match each word to its meaning.",
    ],
    prerequisiteIds: ["comp.kana.hira-vowels", "comp.kana.hira-k-row"],
    assessmentMethods: ["structured_practice", "review"],
    sswLevel: null,
  },
  {
    ...aiDraft,
    id: "comp.ssw.handwash-phrase",
    title: "Hand-washing phrase (recognition)",
    group: "ssw_hygiene_sanitation",
    description:
      "Recognise and understand the phrase てを あらいます as a whole. This is an introduction to workplace hygiene language, not yet something to produce.",
    objectives: [
      "Recognise てを あらいます when you see or hear it.",
      "Know that it means \"(I) wash my hands.\"",
    ],
    prerequisiteIds: [],
    assessmentMethods: ["structured_practice"],
    sswLevel: "introduction",
  },
];
