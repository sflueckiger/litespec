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

describe('scopefile — flat, implemented-only list', () => {
  it('lists implemented works + partial package, and omits in-flight', () => {
    // standalone done work
    spec('0001-alpha', 'Alpha');
    // a package with one done child (spec) and one in-flight child (wip)
    packageManifest('0003-bundle', 'Bundle');
    spec('0004-first', 'First', { package: '0003-bundle', order: 1 });
    wipChild('0003-bundle', '0005-second', 'Second', 2);

    const out = writeScopefile(root);

    // standalone implemented work
    expect(out).toMatch(/- \*\*0001-alpha\*\* Alpha —/);
    // package listed once, marked partial (1 of 2 children done)
    expect(out).toMatch(/- 📦 \*\*0003-bundle\*\* Bundle —.*_partial implementation_/);
    // finished child annotated as part of its package
    expect(out).toMatch(/- \*\*0004-first\*\* First —.*_part of 0003-bundle_/);
    // in-flight child does NOT appear anywhere
    expect(out).not.toContain('Second');
    expect(out).not.toContain('0005-second');
    // no section headers / progress fractions in the flat model
    expect(out).not.toContain('## Packages');
    expect(out).not.toContain('## In flight');
    expect(out).not.toMatch(/\d+\/\d+ done/);
  });

  it('marks a fully-done package complete', () => {
    packageManifest('0002-duo', 'Duo');
    spec('0003-a', 'A', { package: '0002-duo', order: 1 });
    spec('0004-b', 'B', { package: '0002-duo', order: 2 });
    const out = writeScopefile(root);
    expect(out).toMatch(/- 📦 \*\*0002-duo\*\* Duo —.*_complete_/);
  });

  it('handles an empty project', () => {
    const out = writeScopefile(root);
    expect(out).toContain('_nothing implemented yet_');
  });
});
