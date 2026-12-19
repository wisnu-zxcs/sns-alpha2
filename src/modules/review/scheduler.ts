/**
 * SM-2-inspired spaced-review scheduler (specification 4.4, 5.3).
 *
 * Pure and deterministic: the caller passes `now`, and every number that
 * shapes the schedule lives in `scheduleConfig`, so the algorithm can be
 * tuned or replaced without touching the UI or the database code.
 */

export const gradeValues = ["again", "hard", "good", "easy"] as const;
export type Grade = (typeof gradeValues)[number];

export const scheduleConfig = {
  initialEase: 2.5,
  minEase: 1.3,
  /** A forgotten item comes back this many minutes later. */
  relearnMinutes: 10,
  maxIntervalDays: 180,
  easeDelta: { again: -0.2, hard: -0.15, good: 0, easy: 0.15 },
  hardMultiplier: 1.2,
  easyBonus: 1.3,
  /** Fixed early steps (in days) after the first successful recalls. */
  firstIntervals: { good: [1, 3], easy: [3, 6] },
  /** Forgotten this many times: flag as "often forgotten". */
  leechLapses: 3,
} as const;

export type ReviewState = {
  ease: number;
  intervalDays: number;
  repetitions: number;
  lapses: number;
};

export type Scheduled = { state: ReviewState; dueAt: Date };

export const initialState: ReviewState = {
  ease: scheduleConfig.initialEase,
  intervalDays: 0,
  repetitions: 0,
  lapses: 0,
};

const DAY_MS = 24 * 60 * 60 * 1000;
const MINUTE_MS = 60 * 1000;

const clampEase = (e: number) =>
  Math.round(Math.max(scheduleConfig.minEase, e) * 100) / 100;
const capInterval = (d: number) =>
  Math.min(scheduleConfig.maxIntervalDays, Math.max(1, Math.round(d)));

export function schedule(state: ReviewState, grade: Grade, now: Date): Scheduled {
  const cfg = scheduleConfig;
  const ease = clampEase(state.ease + cfg.easeDelta[grade]);

  if (grade === "again") {
    return {
      state: { ease, intervalDays: 0, repetitions: 0, lapses: state.lapses + 1 },
      dueAt: new Date(now.getTime() + cfg.relearnMinutes * MINUTE_MS),
    };
  }

  const repetitions = state.repetitions + 1;
  let interval: number;
  if (grade === "hard") {
    interval =
      state.repetitions === 0
        ? 1
        : Math.max(state.intervalDays + 1, state.intervalDays * cfg.hardMultiplier);
  } else if (repetitions <= cfg.firstIntervals.good.length) {
    interval = cfg.firstIntervals[grade][repetitions - 1];
  } else if (grade === "good") {
    interval = Math.max(state.intervalDays + 1, state.intervalDays * ease);
  } else {
    interval = Math.max(
      state.intervalDays + 2,
      state.intervalDays * ease * cfg.easyBonus,
    );
  }
  const intervalDays = capInterval(interval);
  return {
    state: { ease, intervalDays, repetitions, lapses: state.lapses },
    dueAt: new Date(now.getTime() + intervalDays * DAY_MS),
  };
}

/**
 * What a practice answer does to the schedule. Practice only introduces an
 * item to review (or graduates it from its first step); after that, only
 * review answers move the interval, so repeated practice cannot inflate it.
 */
export function applyPractice(
  existing: ReviewState | null,
  correct: boolean,
  now: Date,
): Scheduled | null {
  if (existing === null) {
    return correct
      ? schedule(initialState, "good", now)
      : { state: initialState, dueAt: now };
  }
  if (existing.repetitions === 0 && correct) {
    return schedule(existing, "good", now);
  }
  return null;
}

/** Plain-language timing for the UI. */
export function describeInterval(dueAt: Date, now: Date): string {
  const ms = dueAt.getTime() - now.getTime();
  if (ms <= 0) return "now";
  if (ms < 60 * MINUTE_MS) return `in ${Math.max(1, Math.round(ms / MINUTE_MS))} min`;
  if (ms < DAY_MS) return `in ${Math.round(ms / (60 * MINUTE_MS))} h`;
  const days = Math.round(ms / DAY_MS);
  return days === 1 ? "tomorrow" : `in ${days} days`;
}

export const isOftenForgotten = (lapses: number) =>
  lapses >= scheduleConfig.leechLapses;
