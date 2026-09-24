import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../../src/cli/index.js';
import { rootFor, type Root } from '../../src/core/paths.js';

let tmp: string;
let root: Root;
let cwd: string;
let argv: string[];

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-backfill-'));
  root = rootFor(tmp);
  fs.mkdirSync(root.scope, { recursive: true });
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

describe('backfill', () => {
  it('creates spec file at scope/<id>.spec.md with correct frontmatter', async () => {
    await run('backfill', '0001-auth', '--title', 'Auth module', '--apps', 'cli', '--desc', 'Handles authentication');
    const specPath = path.join(root.scope, '0001-auth.spec.md');
    expect(fs.existsSync(specPath)).toBe(true);
    const content = fs.readFileSync(specPath, 'utf8');
    expect(content).toContain('id: 0001-auth');
    expect(content).toContain('status: done');
    expect(content).toContain('title: Auth module');
    expect(content).toContain('## Summary');
    expect(content).toContain('## Key files');
  });

  it('regenerates scopefile and id appears in Done section', async () => {
    await run('backfill', '0001-auth', '--title', 'Auth module', '--apps', 'cli');
    const scopefile = fs.readFileSync(path.join(root.scope, 'scopefile.md'), 'utf8');
    expect(scopefile).toContain('0001-auth');
    expect(scopefile).toContain('## Done');
  });

  it('errors if spec already exists', async () => {
    await run('backfill', '0001-auth', '--title', 'Auth module', '--apps', 'cli');
    const { err } = await run('backfill', '0001-auth', '--title', 'Auth module', '--apps', 'cli');
    expect(String(err)).toMatch(/already exists/);
  });

  it('--json output matches { id, specPath }', async () => {
    const { out } = await run('backfill', '0001-auth', '--title', 'Auth module', '--apps', 'cli', '--json');
    const parsed = JSON.parse(out);
    expect(parsed.id).toBe('0001-auth');
    expect(parsed.specPath).toMatch(/0001-auth\.spec\.md/);
  });
});
