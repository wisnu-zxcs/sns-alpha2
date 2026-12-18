/**
 * Minimal parser for the project's Keep a Changelog file.
 * Format: "## [Label] - YYYY-MM-DD", "### Group", "- item".
 * Items must be on a single line (no hard wrapping).
 */

export type ChangelogGroup = { title: string; items: string[] };
export type ChangelogRelease = {
  label: string;
  date?: string;
  groups: ChangelogGroup[];
};

const releaseRe = /^##\s+\[(.+?)\](?:\s+-\s+(\d{4}-\d{2}-\d{2}))?\s*$/;

export function parseChangelog(markdown: string): ChangelogRelease[] {
  const releases: ChangelogRelease[] = [];
  let release: ChangelogRelease | undefined;
  let group: ChangelogGroup | undefined;

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trimEnd();
    const releaseMatch = releaseRe.exec(line);
    if (releaseMatch) {
      release = { label: releaseMatch[1], date: releaseMatch[2], groups: [] };
      releases.push(release);
      group = undefined;
      continue;
    }
    if (!release) continue;
    if (line.startsWith("### ")) {
      group = { title: line.slice(4).trim(), items: [] };
      release.groups.push(group);
      continue;
    }
    if (line.startsWith("- ") && group) {
      group.items.push(line.slice(2).trim());
    }
  }
  return releases;
}
