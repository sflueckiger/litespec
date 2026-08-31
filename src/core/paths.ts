import path from 'node:path';
import fs from 'node:fs';
import { CONFIG_FILE, DIRS } from './schemas.js';

export interface Root {
  /** Absolute path to the project root (dir containing litespec.yaml). */
  dir: string;
  config: string;
  doc: string;
  wip: string;
  scope: string;
  done: string;
}

function toRoot(dir: string): Root {
  return {
    dir,
    config: path.join(dir, CONFIG_FILE),
    doc: path.join(dir, DIRS.doc),
    wip: path.join(dir, DIRS.wip),
    scope: path.join(dir, DIRS.scope),
    done: path.join(dir, DIRS.done),
  };
}

/**
 * Walk up from `start` looking for the litespec root marker (litespec.yaml).
 * Returns null if none is found.
 */
export function findRoot(start: string = process.cwd()): Root | null {
  let dir = path.resolve(start);
  while (true) {
    if (fs.existsSync(path.join(dir, CONFIG_FILE))) return toRoot(dir);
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
      `No litespec project found (missing ${CONFIG_FILE}). Run \`ls scaffold\` first.`,
    );
  }
  return root;
}

/** The root to use for scaffolding: an existing root, or the given/current dir. */
export function rootFor(dir: string = process.cwd()): Root {
  return findRoot(dir) ?? toRoot(path.resolve(dir));
}
