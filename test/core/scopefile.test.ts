import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rootFor, type Root } from '../../src/core/paths.js';
import { writeFrontmatter } from '../../src/core/frontmatter.js';
import { writeScopefile } from '../../src/core/scopefile.js';

let tmp: string;
let root: Root;

function spec(id: string, title: string, extra: Record<string, unknown> = {}) {
  writeFrontmatter(
    path.join(root.scope, `${id}.spec.md`),
    { id, title, type: 'feature', status: 'done', apps: [], desc: `${title} desc`, ...extra },
    '## Summary\n',
  );
}

function wipWork(id: string, title: string, status: string) {
  const dir = path.join(root.wip, id);
  fs.mkdirSync(dir, { recursive: true });
  writeFrontmatter(
    path.join(dir, 'brief.md'),
    { id, title, type: 'feature', status, apps: [], desc: `${title} desc` },
    '## Why\n',
  );
}

function wipChild(pkg: string, id: string, title: string, order: number, status = 'briefed') {
  const dir = path.join(root.wip, pkg, id);
  fs.mkdirSync(dir, { recursive: true });
  writeFrontmatter(
    path.join(dir, 'brief.md'),
    { id, title, type: 'feature', status, apps: [], package: pkg, order, desc: `${title} desc` },
    '## Why\n',
  );
}

function packageManifest(id: string, title: string) {
  const dir = path.join(root.wip, id);
  fs.mkdirSync(dir, { recursive: true });
  writeFrontmatter(path.join(dir, 'package.md'), { id, title, desc: `${title} desc` }, '## Goal\n');
}

/** The `## Section` heading a line containing `needle` falls under. */
function sectionOf(out: string, needle: string): string | null {
  let current: string | null = null;
  for (const line of out.split('\n')) {
    const m = line.match(/^## (.+)$/);
    if (m) current = m[1];
    else if (line.includes(needle)) return current;
  }
  return null;
}

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-scope-'));
  root = rootFor(tmp);
  fs.mkdirSync(root.scope, { recursive: true });
  fs.mkdirSync(root.wip, { recursive: true });
});

afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('scopefile — Backlog / Ready / In progress / Done', () => {
  it('buckets each work by status, and in-flight work now appears', () => {
    wipWork('0001-back', 'Backlogged', 'briefed');
    wipWork('0002-ready', 'Readied', 'checked');
    wipWork('0003-prog', 'Progressing', 'implemented');
    spec('0004-done', 'Doner');

    const out = writeScopefile(root);

    expect(sectionOf(out, '0001-back')).toBe('Backlog');
    expect(sectionOf(out, '0002-ready')).toBe('Ready');
    expect(sectionOf(out, '0003-prog')).toBe('In progress');
    expect(sectionOf(out, '0004-done')).toBe('Done');
    // in-flight work (the 0008 reversal) is present with its status annotated
    expect(out).toMatch(/- \*\*0001-back\*\* Backlogged —.*_briefed_/);
  });

  it('places a partial package in In progress and its children in their own sections', () => {
    packageManifest('0010-bundle', 'Bundle');
    spec('0011-a', 'A', { package: '0010-bundle', order: 1 }); // done child
    wipChild('0010-bundle', '0012-b', 'B', 2, 'briefed'); // in-flight child

    const out = writeScopefile(root);

    expect(sectionOf(out, '📦 **0010-bundle**')).toBe('In progress');
    expect(out).toMatch(/- 📦 \*\*0010-bundle\*\* Bundle —.*_partial implementation_/);
    expect(sectionOf(out, '0011-a')).toBe('Done');
    expect(sectionOf(out, '0012-b')).toBe('Backlog');
    expect(out).toMatch(/- \*\*0012-b\*\* B —.*_part of 0010-bundle_/);
  });

  it('marks a fully-finished package complete under Done', () => {
    packageManifest('0020-duo', 'Duo');
    spec('0021-x', 'X', { package: '0020-duo', order: 1 });
    spec('0022-y', 'Y', { package: '0020-duo', order: 2 });

    const out = writeScopefile(root);

    expect(sectionOf(out, '📦 **0020-duo**')).toBe('Done');
    expect(out).toMatch(/- 📦 \*\*0020-duo\*\* Duo —.*_complete_/);
  });

  it('renders all four headers with _none_ for an empty project', () => {
    const out = writeScopefile(root);

    expect(out).toContain('## Backlog');
    expect(out).toContain('## Ready');
    expect(out).toContain('## In progress');
    expect(out).toContain('## Done');
    expect(out.match(/_none_/g)).toHaveLength(4);
  });
});
