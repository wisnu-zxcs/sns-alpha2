import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseChangelog } from "@/modules/changelog/parse";
import pkg from "../../package.json";

const sample = `# Changelog

## [Unreleased]

### Planned

- Next thing

## [App 0.1.0] - 2026-12-18

### Added

- Thing one
- Thing two

### Fixed

- A bug
`;

describe("parseChangelog", () => {
  it("parses releases, dates, groups, and items", () => {
    const releases = parseChangelog(sample);
    expect(releases.map((r) => r.label)).toEqual(["Unreleased", "App 0.1.0"]);
    expect(releases[1].date).toBe("2026-12-18");
    expect(releases[1].groups.map((g) => g.title)).toEqual(["Added", "Fixed"]);
    expect(releases[1].groups[0].items).toEqual(["Thing one", "Thing two"]);
  });

  it("ignores text before the first release", () => {
    expect(parseChangelog("# Changelog\n- stray")).toEqual([]);
  });
});

describe("CHANGELOG.md discipline", () => {
  const releases = parseChangelog(
    readFileSync(path.resolve(__dirname, "../../CHANGELOG.md"), "utf8"),
  );

  it("starts with an Unreleased section", () => {
    expect(releases[0]?.label).toBe("Unreleased");
  });

  it("records the current package.json version as an App release", () => {
    const labels = releases.map((r) => r.label);
    expect(labels).toContain(`App ${pkg.version}`);
  });

  it("dates every released version", () => {
    for (const release of releases.filter((r) => r.label !== "Unreleased")) {
      expect(release.date, `${release.label} needs a date`).toBeTruthy();
    }
  });

  it("keeps the specification baseline entry", () => {
    expect(releases.map((r) => r.label)).toContain("Spec 2.0.0");
  });
});
