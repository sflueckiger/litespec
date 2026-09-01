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

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-scope-'));
  root = rootFor(tmp);
  fs.mkdirSync(root.scope, { recursive: true });
  fs.mkdirSync(root.wip, { recursive: true });
});

afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('scopefile package-aware rendering', () => {
  it('renders a package container with progress and both done + in-flight children', () => {
    // standalone done work
    spec('0001-alpha', 'Alpha');
    // a package with one done child (spec) and one in-flight child (wip)
    packageManifest('0003-bundle', 'Bundle');
    spec('0004-first', 'First', { package: '0003-bundle', order: 1 });
    wipChild('0003-bundle', '0005-second', 'Second', 2);

    const out = writeScopefile(root);

    // standalone spec shows in Implemented
    expect(out).toMatch(/## Implemented[\s\S]*\*\*Alpha\*\*/);
    // package container with n/m progress
    expect(out).toMatch(/📦 Bundle \(`0003-bundle`\) — 1\/2 done/);
    // done child marked ✓, in-flight child marked with status, both nested
    expect(out).toMatch(/- ✓ \*\*First\*\*/);
    expect(out).toMatch(/- · `briefed` \*\*Second\*\*/);
    // the done child is NOT orphaned in the standalone Implemented list
    const implemented = out.slice(out.indexOf('## Implemented'), out.indexOf('## Packages'));
    expect(implemented).not.toContain('First');
  });

  it('handles an empty project', () => {
    const out = writeScopefile(root);
    expect(out).toContain('_nothing standalone implemented yet_');
    expect(out).toContain('## Packages');
    expect(out).toContain('_none_');
  });
});
