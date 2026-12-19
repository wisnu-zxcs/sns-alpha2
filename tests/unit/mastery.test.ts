import { describe, expect, it } from "vitest";
import {
  computeCompetencyState,
  isMet,
  masteryConfig,
  type EvidenceEvent,
} from "@/modules/intelligence/mastery";

const t0 = new Date("2026-12-10T00:00:00Z").getTime();
const ev = (
  hoursFromStart: number,
  isCorrect: boolean,
  source: "practice" | "review" = "practice",
): EvidenceEvent => ({ isCorrect, source, at: new Date(t0 + hoursFromStart * 3600000) });

const run = (n: number, ok = true, start = 0) =>
  Array.from({ length: n }, (_, i) => ev(start + i * 0.1, ok));

describe("mastery model", () => {
  it("reports no evidence honestly", () => {
    const s = computeCompetencyState([]);
    expect(s.status).toBe("no_evidence");
    expect(s.recentAccuracy).toBeNull();
  });

  it("does not treat one correct answer as proficiency or mastery", () => {
    const s = computeCompetencyState([ev(0, true)]);
    expect(s.status).toBe("practising");
    expect(s.missing.join(" ")).toMatch(/more answers/);
  });

  it("is proficient with enough accurate answers, but not mastered without spaced review", () => {
    const s = computeCompetencyState(run(12));
    expect(s.status).toBe("proficient");
    expect(s.missing.join(" ")).toMatch(/after your first correct answer/);
    expect(isMet(s.status)).toBe(true);
  });

  it("cannot be mastered by grinding one session, however many easy answers", () => {
    const s = computeCompetencyState(run(200));
    expect(s.status).toBe("proficient");
  });

  it("is mastered with accuracy, volume and a correct review after a gap", () => {
    const events = [...run(10), ev(30, true, "review")];
    const s = computeCompetencyState(events);
    expect(s.status).toBe("mastered");
    expect(s.missing).toEqual([]);
  });

  it("requires the gap: a review too soon does not count", () => {
    const events = [...run(10), ev(masteryConfig.mastered.spacedReviewGapHours - 5, true, "review")];
    expect(computeCompetencyState(events).status).toBe("proficient");
  });

  it("drops back when recent accuracy falls", () => {
    const events = [...run(10), ev(30, true, "review"), ...run(6, false, 40)];
    expect(computeCompetencyState(events).status).not.toBe("mastered");
  });

  it("experimental content cannot confer mastery", () => {
    const events = [...run(10), ev(30, true, "review")];
    const s = computeCompetencyState(events, "experimental");
    expect(s.status).toBe("proficient");
    expect(s.missing.join(" ")).toMatch(/experimental/);
  });

  it("orders events by time regardless of input order", () => {
    const events = [...run(10), ev(30, true, "review")].reverse();
    expect(computeCompetencyState(events).status).toBe("mastered");
  });

  it("estimates retention only from enough review answers, as an estimate", () => {
    expect(computeCompetencyState([ev(0, true, "review"), ev(1, true, "review")]).retention).toBe("unknown");
    const hold = [ev(0, true, "review"), ev(24, true, "review"), ev(48, true, "review")];
    expect(computeCompetencyState(hold).retention).toBe("holding");
    const fade = [ev(0, false, "review"), ev(24, false, "review"), ev(48, true, "review")];
    expect(computeCompetencyState(fade).retention).toBe("fading");
  });

  it("reports confidence from the amount of evidence", () => {
    expect(computeCompetencyState(run(2)).confidence).toBe("low");
    expect(computeCompetencyState(run(6)).confidence).toBe("medium");
    expect(computeCompetencyState(run(12)).confidence).toBe("high");
  });
});
