import path from 'node:path';
import fs from 'node:fs';
import { CONFIG_FILE, DIRS, LITESPEC_DIR } from './schemas.js';

export interface Root {
  /** The project root (repo dir that contains the litespec/ directory). */
  projectDir: string;
  /** The litespec/ data directory (contains litespec.yaml + doc/wip/scope/done). */
  dir: string;
  config: string;
  notes: string;
  doc: string;
  wip: string;
  scope: string;
  done: string;
}

function toRoot(projectDir: string): Root {
  const dir = path.join(projectDir, LITESPEC_DIR);
  return {
    projectDir,
    dir,
    config: path.join(dir, CONFIG_FILE),
    notes: path.join(dir, 'notes.md'),
    doc: path.join(dir, DIRS.doc),
    wip: path.join(dir, DIRS.wip),
    scope: path.join(dir, DIRS.scope),
    done: path.join(dir, DIRS.done),
  };
}

/** True if `projectDir` contains a litespec/litespec.yaml marker. */
function isRoot(projectDir: string): boolean {
  return fs.existsSync(path.join(projectDir, LITESPEC_DIR, CONFIG_FILE));
}

/**
 * Walk up from `start` looking for a litespec/ directory (marked by
 * litespec/litespec.yaml). Returns null if none is found.
 */
export function findRoot(start: string = process.cwd()): Root | null {
  let dir = path.resolve(start);
  while (true) {
    if (isRoot(dir)) return toRoot(dir);
    const parent = path.dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/** Like findRoot but throws a helpful error when litespec isn't initialised. */
export function requireRoot(start?: string): Root {
  const root = findRoot(start);
  if (!root) {
    throw new Error(
      `No litespec project found (missing ${LITESPEC_DIR}/${CONFIG_FILE}). Run \`ls scaffold\` first.`,
    );
  }
  return root;
}

/** The root to use for scaffolding: an existing root, or the given/current dir. */
export function rootFor(dir: string = process.cwd()): Root {
  return findRoot(dir) ?? toRoot(path.resolve(dir));
}

/** Display a path relative to the project root (e.g. "litespec/wip/..."). */
export function rel(root: Root, p: string): string {
  return path.relative(root.projectDir, p);
}
