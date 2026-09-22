import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../../src/cli/index.js';
import { rootFor, type Root } from '../../src/core/paths.js';
import { readFrontmatter } from '../../src/core/frontmatter.js';
import { WorkFrontmatter } from '../../src/core/schemas.js';

let tmp: string;
let root: Root;
let cwd: string;
let argv: string[];

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-deps-'));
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

async function run(...args: string[]): Promise<{ err: unknown }> {
  process.argv = ['node', 'litespec', ...args];
  const original = process.stdout.write.bind(process.stdout);
  process.stdout.write = (() => true) as typeof process.stdout.write;
  try {
    await runCli(process.argv);
    return { err: undefined };
  } catch (err) {
    return { err };
  } finally {
    process.stdout.write = original;
  }
}

describe('new work --deps', () => {
  it('throws when --deps is given without --package', async () => {
    const { err } = await run('new', 'work', 'child', '--deps', 'some-id');
    expect(String(err)).toMatch(/--deps requires --package/);
  });

  it('throws when a dep id is not a sibling in the package', async () => {
    // Create a package first
    await run('new', 'package', 'mypkg', '--title', 'My Package');
    const pkgs = fs.readdirSync(root.wip);
    const pkgId = pkgs[0];

    const { err } = await run(
      'new', 'work', 'child', '--package', pkgId, '--deps', 'nonexistent-id',
    );
    expect(String(err)).toMatch(/Unknown dep\(s\): nonexistent-id/);
  });

  it('writes deps to brief.md frontmatter when valid sibling ids are given', async () => {
    // Create package + first child (will be the dep)
    await run('new', 'package', 'mypkg', '--title', 'My Package');
    const pkgId = fs.readdirSync(root.wip)[0];
    await run('new', 'work', 'first', '--package', pkgId, '--order', '1');

    // Find the first child's id
    const pkgDir = path.join(root.wip, pkgId);
    const firstChildId = fs.readdirSync(pkgDir).find((d) => d !== 'package.md')!;

    // Create second child with dep on first
    await run('new', 'work', 'second', '--package', pkgId, '--order', '2', '--deps', firstChildId);

    const children = fs.readdirSync(pkgDir).filter((d) => d !== 'package.md');
    const secondChildId = children.find((c) => c !== firstChildId)!;
    const { data } = readFrontmatter(
      path.join(pkgDir, secondChildId, 'brief.md'),
      WorkFrontmatter,
    );
    expect(data.deps).toEqual([firstChildId]);
  });
});
