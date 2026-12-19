import { describe, expect, it } from "vitest";
import {
  applyPractice,
  describeInterval,
  initialState,
  schedule,
  scheduleConfig,
} from "@/modules/review/scheduler";

const now = new Date("2026-12-20T00:00:00Z");
const days = (d: Date) => (d.getTime() - now.getTime()) / 86400000;

describe("scheduler", () => {
  it("steps good answers 1 day, 3 days, then grows by ease", () => {
    const a = schedule(initialState, "good", now);
    expect(a.state.intervalDays).toBe(1);
    const b = schedule(a.state, "good", now);
    expect(b.state.intervalDays).toBe(3);
    const c = schedule(b.state, "good", now);
    expect(c.state.intervalDays).toBe(8); // round(3 * 2.5)
    expect(days(c.dueAt)).toBe(8);
  });

  it("gives easy a longer start and raises ease", () => {
    const e = schedule(initialState, "easy", now);
    expect(e.state.intervalDays).toBe(3);
    expect(e.state.ease).toBeGreaterThan(scheduleConfig.initialEase);
  });

  it("brings a forgotten item back in minutes, counts the lapse, lowers ease", () => {
    const learned = schedule(schedule(initialState, "good", now).state, "good", now);
    const f = schedule(learned.state, "again", now);
    expect(f.state.repetitions).toBe(0);
    expect(f.state.lapses).toBe(1);
    expect(f.state.ease).toBeLessThan(learned.state.ease);
    expect(f.dueAt.getTime() - now.getTime()).toBe(scheduleConfig.relearnMinutes * 60000);
  });

  it("never lets ease fall below the minimum or intervals pass the cap", () => {
    let s = initialState;
    for (let i = 0; i < 30; i++) s = schedule(s, "again", now).state;
    expect(s.ease).toBe(scheduleConfig.minEase);
    let g = initialState;
    for (let i = 0; i < 40; i++) g = schedule(g, "easy", now).state;
    expect(g.intervalDays).toBeLessThanOrEqual(scheduleConfig.maxIntervalDays);
  });

  it("hard grows slower than good", () => {
    const base = schedule(schedule(initialState, "good", now).state, "good", now).state;
    expect(schedule(base, "hard", now).state.intervalDays).toBeLessThan(
      schedule(base, "good", now).state.intervalDays,
    );
  });
});

describe("practice and the schedule", () => {
  it("introduces a new item: due tomorrow if right, due now if wrong", () => {
    expect(applyPractice(null, true, now)?.state.intervalDays).toBe(1);
    expect(applyPractice(null, false, now)?.dueAt).toEqual(now);
  });

  it("graduates a learning item once, and then ignores further practice", () => {
    const learning = { ...initialState };
    expect(applyPractice(learning, true, now)?.state.repetitions).toBe(1);
    expect(applyPractice(learning, false, now)).toBeNull();
    const graduated = schedule(initialState, "good", now).state;
    expect(applyPractice(graduated, true, now)).toBeNull();
  });
});

describe("describeInterval", () => {
  it("speaks plainly", () => {
    expect(describeInterval(now, now)).toBe("now");
    expect(describeInterval(new Date(now.getTime() + 10 * 60000), now)).toBe("in 10 min");
    expect(describeInterval(new Date(now.getTime() + 3 * 3600000), now)).toBe("in 3 h");
    expect(describeInterval(new Date(now.getTime() + 86400000), now)).toBe("tomorrow");
    expect(describeInterval(new Date(now.getTime() + 5 * 86400000), now)).toBe("in 5 days");
  });
});
