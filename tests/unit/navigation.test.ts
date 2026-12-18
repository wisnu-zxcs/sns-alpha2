import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { allNav } from "@/modules/navigation/routes";

const appDir = path.resolve(__dirname, "../../src/app");

/** Collect the URL path of every page.tsx under src/app (route groups removed). */
function pageRoutes(dir = appDir, prefix = ""): string[] {
  const routes: string[] = [];
  for (const name of readdirSync(dir)) {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) {
      const isGroup = name.startsWith("(") && name.endsWith(")");
      routes.push(...pageRoutes(full, isGroup ? prefix : `${prefix}/${name}`));
    } else if (name === "page.tsx") {
      routes.push(prefix === "" ? "/" : prefix);
    }
  }
  return routes;
}

describe("navigation route map", () => {
  const routes = pageRoutes();

  it("has unique ids", () => {
    const ids = allNav.map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("has no dead links: every available item points at a real page", () => {
    for (const item of allNav.filter((i) => i.status === "available")) {
      expect(item.href, `${item.id} needs an href`).toBeTruthy();
      expect(routes, `${item.id} -> ${item.href}`).toContain(item.href);
    }
  });

  it("planned items have no href and name their phase", () => {
    for (const item of allNav.filter((i) => i.status === "planned")) {
      expect(item.href, `${item.id} must not link yet`).toBeUndefined();
      expect(item.plannedPhase, `${item.id} needs a phase`).toBeTruthy();
    }
  });

  it("keeps all eight primary areas from the specification", () => {
    const ids = allNav.map((i) => i.id);
    for (const id of [
      "home",
      "learn",
      "practice",
      "review",
      "simulate",
      "game-zone",
      "exams",
      "progress",
    ]) {
      expect(ids).toContain(id);
    }
  });
});
