import type { Competency } from "./schema";

/** Pure helpers over the competency prerequisite graph. */

type Graph = ReadonlyMap<string, readonly string[]>;

function toGraph(competencies: readonly Competency[]): Graph {
  return new Map(competencies.map((c) => [c.id, c.prerequisiteIds]));
}

/**
 * Returns one cycle as a list of IDs (first ID repeated at the end), or null
 * when the graph is acyclic. Unknown prerequisite IDs are ignored here; the
 * catalog validator reports them separately.
 */
export function findCycle(
  competencies: readonly Competency[],
): string[] | null {
  const graph = toGraph(competencies);
  const state = new Map<string, "visiting" | "done">();
  const stack: string[] = [];

  function visit(id: string): string[] | null {
    if (state.get(id) === "done") return null;
    if (state.get(id) === "visiting") {
      return [...stack.slice(stack.indexOf(id)), id];
    }
    state.set(id, "visiting");
    stack.push(id);
    for (const next of graph.get(id) ?? []) {
      if (!graph.has(next)) continue;
      const cycle = visit(next);
      if (cycle) return cycle;
    }
    stack.pop();
    state.set(id, "done");
    return null;
  }

  for (const id of graph.keys()) {
    const cycle = visit(id);
    if (cycle) return cycle;
  }
  return null;
}

/** All competencies that must come before `id`, directly or indirectly. */
export function transitivePrerequisites(
  id: string,
  competencies: readonly Competency[],
): string[] {
  const graph = toGraph(competencies);
  const seen = new Set<string>();
  const queue = [...(graph.get(id) ?? [])];
  while (queue.length > 0) {
    const next = queue.shift()!;
    if (seen.has(next)) continue;
    seen.add(next);
    queue.push(...(graph.get(next) ?? []));
  }
  return [...seen];
}

/**
 * Prerequisites-first ordering. Ties keep catalog order, so the result is
 * deterministic. Throws if the graph has a cycle.
 */
export function topologicalOrder(
  competencies: readonly Competency[],
): string[] {
  const cycle = findCycle(competencies);
  if (cycle) {
    throw new Error(`Prerequisite cycle: ${cycle.join(" -> ")}`);
  }
  const graph = toGraph(competencies);
  const placed = new Set<string>();
  const order: string[] = [];

  function place(id: string) {
    if (placed.has(id)) return;
    placed.add(id);
    for (const pre of graph.get(id) ?? []) {
      if (graph.has(pre)) place(pre);
    }
    order.push(id);
  }

  for (const c of competencies) place(c.id);
  return order;
}
