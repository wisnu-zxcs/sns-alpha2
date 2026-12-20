/**
 * Route map for SNS (single source of truth for navigation).
 *
 * Rule from the specification: no dead navigation links. An item is either
 * `available` (has a real route) or `planned` (no href, shown as disabled
 * with the phase it arrives in). Items move to `available` only in the PR
 * that implements them.
 */

export type NavStatus = "available" | "planned";

export type NavItem = {
  id: string;
  label: string;
  labelJa: string;
  description: string;
  status: NavStatus;
  href?: string;
  plannedPhase?: string;
};

export const primaryNav: readonly NavItem[] = [
  {
    id: "home",
    label: "Home",
    labelJa: "ホーム",
    description: "Where you are and what to do next",
    status: "available",
    href: "/",
  },
  {
    id: "learn",
    label: "Learn",
    labelJa: "学習",
    description: "Structured curriculum and lessons",
    status: "available",
    href: "/learn",
  },
  {
    id: "practice",
    label: "Practice",
    labelJa: "練習",
    description: "Mixed practice that targets weak and due skills",
    status: "available",
    href: "/practice",
  },
  {
    id: "review",
    label: "Review",
    labelJa: "復習",
    description: "Spaced repetition",
    status: "available",
    href: "/review",
  },
  {
    id: "simulate",
    label: "Simulate",
    labelJa: "シミュレーション",
    description: "Branching scenarios",
    status: "planned",
    plannedPhase: "Phase 4",
  },
  {
    id: "game-zone",
    label: "Game Zone",
    labelJa: "ゲーム",
    description: "Optional playful practice",
    status: "planned",
    plannedPhase: "Phase 4",
  },
  {
    id: "exams",
    label: "Exams",
    labelJa: "試験",
    description: "Practice exams and readiness",
    status: "planned",
    plannedPhase: "Phase 5",
  },
  {
    id: "progress",
    label: "Progress",
    labelJa: "進捗",
    description: "Evidence-based progress and recommendations",
    status: "available",
    href: "/progress",
  },
];

export const secondaryNav: readonly NavItem[] = [
  {
    id: "settings",
    label: "Settings",
    labelJa: "設定",
    description: "Display and study preferences",
    status: "available",
    href: "/settings",
  },
  {
    id: "references",
    label: "Content & references",
    labelJa: "資料",
    description: "Content status, release, and sources",
    status: "available",
    href: "/references",
  },
  {
    id: "about",
    label: "About & Changelog",
    labelJa: "概要",
    description: "Version, status, and release history",
    status: "available",
    href: "/about",
  },
];

export const allNav: readonly NavItem[] = [...primaryNav, ...secondaryNav];
