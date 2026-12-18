import type {
  CurriculumModule,
  Stage,
  Unit,
} from "@/modules/curriculum/schema";
import { aiDraft } from "./meta";

/**
 * Stage names are SNS's own learning structure, not official JLPT/JFT
 * levels (specification 3.2). Nothing here is labelled N5 or N4.
 */
export const stages: Stage[] = [
  {
    ...aiDraft,
    id: "stage.foundations",
    order: 1,
    title: "Japanese Foundations",
    titleJa: "日本語のきそ",
    description:
      "Sounds, hiragana, and the very first words. Small, concrete workplace ideas appear gently alongside the language.",
  },
];

export const modules: CurriculumModule[] = [
  {
    ...aiDraft,
    id: "mod.hiragana",
    stageId: "stage.foundations",
    order: 1,
    title: "Sounds and hiragana",
    titleJa: "おとと ひらがな",
    description: "Read your first hiragana and the short words they make.",
  },
  {
    ...aiDraft,
    id: "mod.first-work",
    stageId: "stage.foundations",
    order: 2,
    title: "First steps toward the workplace",
    titleJa: null,
    description:
      "A first look at one practical phrase, so Japanese and the workplace grow together from the start.",
  },
];

export const units: Unit[] = [
  {
    ...aiDraft,
    id: "unit.hira-basics",
    moduleId: "mod.hiragana",
    order: 1,
    title: "Hiragana basics",
    titleJa: null,
    description: "The vowels, the K-row, and your first words.",
  },
  {
    ...aiDraft,
    id: "unit.hygiene-intro",
    moduleId: "mod.first-work",
    order: 1,
    title: "Hygiene: first phrase",
    titleJa: null,
    description: "Recognise one hygiene phrase as a whole.",
  },
];
