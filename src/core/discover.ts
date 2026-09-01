import fs from 'node:fs';
import path from 'node:path';
import { readFrontmatter } from './frontmatter.js';
import { WorkFrontmatter, PackageFrontmatter } from './schemas.js';
import type { Root } from './paths.js';

export interface WorkEntry {
  fm: WorkFrontmatter;
  /** Path to the work's directory (wip/done) or spec file (scope). */
  location: string;
  /** Where it lives: which layer. */
  layer: 'wip' | 'scope' | 'done';
}

export interface PackageEntry {
  fm: PackageFrontmatter;
  location: string;
  children: WorkEntry[];
}

export interface Discovery {
  /** In-flight standalone works (no package), from wip/. */
  wip: WorkEntry[];
  /** In-flight packages with their child works, from wip/. */
  packages: PackageEntry[];
  /** Promoted result specs, from scope/. */
  specs: WorkEntry[];
  /** Archived works, from done/. */
  done: WorkEntry[];
}

function listDirs(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => path.join(dir, d.name));
}

function readWorkDir(dir: string, layer: 'wip' | 'done'): WorkEntry | null {
  const brief = path.join(dir, 'brief.md');
  if (!fs.existsSync(brief)) return null;
  const { data } = readFrontmatter(brief, WorkFrontmatter);
  return { fm: data, location: dir, layer };
}

/** Scan a wip/done layer, separating standalone works from packages. */
function scanWorkLayer(dir: string, layer: 'wip' | 'done') {
  const works: WorkEntry[] = [];
  const packages: PackageEntry[] = [];
  for (const entry of listDirs(dir)) {
    const pkgFile = path.join(entry, 'package.md');
    if (fs.existsSync(pkgFile)) {
      const { data } = readFrontmatter(pkgFile, PackageFrontmatter);
      const children = listDirs(entry)
        .map((child) => readWorkDir(child, layer))
        .filter((w): w is WorkEntry => w !== null)
        .sort((a, b) => (a.fm.order ?? 0) - (b.fm.order ?? 0));
      packages.push({ fm: data, location: entry, children });
      continue;
    }
    const work = readWorkDir(entry, layer);
    if (work) works.push(work);
  }
  return { works, packages };
}

function scanSpecs(dir: string): WorkEntry[] {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.spec.md'))
    .map((f) => {
      const file = path.join(dir, f);
      const { data } = readFrontmatter(file, WorkFrontmatter);
      return { fm: data, location: file, layer: 'scope' as const };
    });
}

export function discover(root: Root): Discovery {
  const wip = scanWorkLayer(root.wip, 'wip');
  const done = scanWorkLayer(root.done, 'done');
  return {
    wip: wip.works,
    packages: wip.packages,
    specs: scanSpecs(root.scope),
    done: done.works,
  };
}

export interface PackageManifest {
  fm: PackageFrontmatter;
  location: string;
  layer: 'wip' | 'done';
}

/** Every package.md across wip/ and done/ (a package moves from wip to done when archived). */
export function listPackageManifests(root: Root): PackageManifest[] {
  const out: PackageManifest[] = [];
  for (const layer of ['wip', 'done'] as const) {
    for (const dir of listDirs(root[layer])) {
      const pkgFile = path.join(dir, 'package.md');
      if (!fs.existsSync(pkgFile)) continue;
      const { data } = readFrontmatter(pkgFile, PackageFrontmatter);
      out.push({ fm: data, location: dir, layer });
    }
  }
  return out;
}

/** Flat list of every work across all layers (package children included). */
export function allWorks(d: Discovery): WorkEntry[] {
  return [...d.wip, ...d.done, ...d.specs, ...d.packages.flatMap((p) => p.children)];
}

/** Find a work by id across all layers. */
export function findWork(root: Root, id: string): WorkEntry | undefined {
  return allWorks(discover(root)).find((w) => w.fm.id === id);
}
