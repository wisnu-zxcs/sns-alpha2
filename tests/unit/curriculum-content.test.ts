import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { catalog } from "@/content/curriculum";
import { validateCatalog } from "@/modules/curriculum/validate";
import { buildSeedSql } from "@/modules/curriculum/seed";
import { statusCounts } from "@/modules/curriculum/queries";

describe("curriculum content", () => {
  it("is internally consistent", () => {
    expect(validateCatalog(catalog)).toEqual([]);
  });

  it("is honestly labelled: AI-drafted content is provisional and unreviewed", () => {
    const counts = statusCounts(catalog);
    expect(counts.verified).toBe(0);
    expect(counts.reviewed_practice).toBe(0);
    expect(counts.experimental).toBe(0);
    expect(counts.provisional).toBeGreaterThan(0);
  });

  it("does not invent references", () => {
    expect(catalog.references).toEqual([]);
  });

  it("keeps the committed seed file in sync with the content", () => {
    const file = readFileSync(
      resolve(__dirname, "../../src/db/seed/0001_curriculum_seed.sql"),
      "utf8",
    );
    expect(file).toBe(buildSeedSql(catalog));
  });
});

describe("catalog validator", () => {
  const clone = () => structuredClone(catalog);

  it("rejects verified content without a reviewer or reference", () => {
    const c = clone();
    c.lessons[0].status = "verified";
    const issues = validateCatalog(c);
    expect(issues.some((i) => i.includes("no reviewer"))).toBe(true);
    expect(issues.some((i) => i.includes("no reference"))).toBe(true);
  });

  it("rejects unknown prerequisites and cycles", () => {
    const c = clone();
    c.competencies[0].prerequisiteIds = ["comp.kana.hira-k-row"];
    expect(validateCatalog(c).some((i) => i.includes("cycle"))).toBe(true);
    const d = clone();
    d.competencies[0].prerequisiteIds = ["comp.nope"];
    expect(validateCatalog(d).some((i) => i.includes("unknown prerequisite"))).toBe(true);
  });

  it("rejects romaji that does not match the reading", () => {
    const c = clone();
    c.items[0].romaji = "zzz";
    expect(validateCatalog(c).some((i) => i.includes("does not match"))).toBe(true);
  });

  it("rejects duplicate IDs", () => {
    const c = clone();
    c.items.push({ ...c.items[0] });
    expect(validateCatalog(c).some((i) => i.startsWith("Duplicate ID"))).toBe(true);
  });
});
