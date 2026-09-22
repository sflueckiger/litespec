import type { WorkEntry } from './discover.js';

/**
 * Topologically sort package children into parallel execution waves using
 * Kahn's BFS algorithm. Wave 0 = children with no deps; wave N = children
 * whose deps are all in waves 0..N-1.
 *
 * Throws if a dependency cycle is detected.
 */
export function waveGroups(children: WorkEntry[]): string[][] {
  if (children.length === 0) return [];

  const idSet = new Set(children.map((c) => c.fm.id));
  // Build adjacency: id -> set of ids that depend on it (reverse edges for BFS)
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, string[]>(); // id -> ids that list id as a dep

  for (const child of children) {
    if (!inDegree.has(child.fm.id)) inDegree.set(child.fm.id, 0);
    if (!dependents.has(child.fm.id)) dependents.set(child.fm.id, []);
  }

  for (const child of children) {
    for (const dep of child.fm.deps ?? []) {
      if (!idSet.has(dep)) continue; // cross-package deps are ignored
      inDegree.set(child.fm.id, (inDegree.get(child.fm.id) ?? 0) + 1);
      dependents.get(dep)!.push(child.fm.id);
    }
  }

  const waves: string[][] = [];
  let remaining = new Set(children.map((c) => c.fm.id));

  while (remaining.size > 0) {
    const wave = [...remaining].filter((id) => (inDegree.get(id) ?? 0) === 0);
    if (wave.length === 0) {
      throw new Error(`Dependency cycle detected: ${[...remaining].join(', ')}`);
    }
    waves.push(wave);
    for (const id of wave) {
      remaining.delete(id);
      for (const dependent of dependents.get(id) ?? []) {
        inDegree.set(dependent, (inDegree.get(dependent) ?? 1) - 1);
      }
    }
  }

  return waves;
}
