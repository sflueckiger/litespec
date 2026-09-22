import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../../src/cli/index.js';
import { rootFor, type Root } from '../../src/core/paths.js';
import { writeFrontmatter } from '../../src/core/frontmatter.js';
import { WorkFrontmatter, PackageFrontmatter } from '../../src/core/schemas.js';

let tmp: string;
let root: Root;
let cwd: string;
let argv: string[];

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-pkgstatus-'));
  root = rootFor(tmp);
  fs.mkdirSync(root.dir, { recursive: true });
  fs.writeFileSync(root.config, 'guardrails:\n  unit: true\n');
  cwd = process.cwd();
  argv = process.argv;
  process.chdir(tmp);
});

afterEach(() => {
  process.chdir(cwd);
  process.argv = argv;
  fs.rmSync(tmp, { recursive: true, force: true });
});

function makePackage(pkgId: string, children: Array<{ id: string; status: string; order: number }>) {
  const pkgDir = path.join(root.wip, pkgId);
  fs.mkdirSync(pkgDir, { recursive: true });
  writeFrontmatter(path.join(pkgDir, 'package.md'), PackageFrontmatter.parse({
    id: pkgId, title: pkgId, desc: '',
  }), '');
  for (const c of children) {
    const childDir = path.join(pkgDir, c.id);
    fs.mkdirSync(childDir, { recursive: true });
    writeFrontmatter(path.join(childDir, 'brief.md'), WorkFrontmatter.parse({
      id: c.id, title: c.id, type: 'feature', status: c.status as never,
      apps: [], package: pkgId, order: c.order, desc: '',
    }), '');
  }
}

async function run(...args: string[]): Promise<{ out: string; err: unknown }> {
  process.argv = ['node', 'litespec', ...args];
  let out = '';
  const original = process.stdout.write.bind(process.stdout);
  process.stdout.write = ((chunk: string) => { out += chunk; return true; }) as typeof process.stdout.write;
  try {
    await runCli(process.argv);
    return { out, err: undefined };
  } catch (err) {
    return { out, err };
  } finally {
    process.stdout.write = original;
  }
}

describe('package-status', () => {
  it('emits correct child ids and statuses for a package with 3 children', async () => {
    makePackage('0001-mypkg', [
      { id: '0002-a', status: 'briefed', order: 1 },
      { id: '0003-b', status: 'checked', order: 2 },
      { id: '0004-c', status: 'implemented', order: 3 },
    ]);
    const { out } = await run('package-status', '0001-mypkg');
    expect(out).toContain('0002-a');
    expect(out).toContain('0003-b');
    expect(out).toContain('0004-c');
    expect(out).toContain('briefed');
    expect(out).toContain('checked');
    expect(out).toContain('implemented');
  });

  it('throws on unknown package id', async () => {
    const { err } = await run('package-status', 'nonexistent-pkg');
    expect(String(err)).toMatch(/nonexistent-pkg/);
  });

  it('--json flag returns { children: [...] } array', async () => {
    makePackage('0001-mypkg', [
      { id: '0002-a', status: 'briefed', order: 1 },
    ]);
    const { out } = await run('package-status', '0001-mypkg', '--json');
    const parsed = JSON.parse(out);
    expect(parsed).toHaveProperty('children');
    expect(Array.isArray(parsed.children)).toBe(true);
    expect(parsed.children[0].id).toBe('0002-a');
  });
});
