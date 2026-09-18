import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runCli } from '../../src/cli/index.js';

let tmp: string;
let cwd: string;
let argv: string[];

/** The repo's shipped prompts dir (same resolution install uses). */
const promptsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'prompts');

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-install-'));
  cwd = process.cwd();
  argv = process.argv;
  process.chdir(tmp);
});

afterEach(() => {
  process.chdir(cwd);
  process.argv = argv;
  fs.rmSync(tmp, { recursive: true, force: true });
});

/** Run a CLI command, suppressing stdout. Returns the thrown error, if any. */
async function run(...args: string[]): Promise<unknown> {
  process.argv = ['node', 'litespec', ...args];
  const original = process.stdout.write.bind(process.stdout);
  process.stdout.write = (() => true) as typeof process.stdout.write;
  try {
    await runCli(process.argv);
    return undefined;
  } catch (err) {
    return err;
  } finally {
    process.stdout.write = original;
  }
}

/** Initialise a litespec project in `tmp` with the given litespec.yaml body. */
function writeProject(configBody: string): void {
  fs.mkdirSync(path.join(tmp, 'litespec'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'litespec', 'litespec.yaml'), configBody);
}

describe('install (registry-driven)', () => {
  it('renders each canonical prompt into the claude command dir (identity render)', async () => {
    await run('install', '--agent', 'claude', '--dir', tmp);

    const destDir = path.join(tmp, '.claude', 'commands', 'ls');
    // ls-work.md -> work.md, with content equal to the canonical prompt.
    const installed = path.join(destDir, 'work.md');
    expect(fs.existsSync(installed)).toBe(true);
    expect(fs.readFileSync(installed, 'utf8')).toBe(
      fs.readFileSync(path.join(promptsDir, 'ls-work.md'), 'utf8'),
    );
    // Every ls-*.md prompt is installed (prefix stripped).
    const count = fs.readdirSync(promptsDir).filter((f) => f.startsWith('ls-') && f.endsWith('.md')).length;
    expect(fs.readdirSync(destDir).length).toBe(count);
  });

  it('errors on an unknown agent and writes nothing', async () => {
    const err = await run('install', '--agent', 'nope', '--dir', tmp);
    expect(String(err)).toMatch(/Unknown agent "nope"/);
    expect(fs.existsSync(path.join(tmp, '.claude'))).toBe(false);
  });

  it('installs the agents from litespec.yaml when no --agent is given', async () => {
    writeProject('agents:\n  - claude\n');
    await run('install', '--dir', tmp);
    expect(fs.existsSync(path.join(tmp, '.claude', 'commands', 'ls', 'work.md'))).toBe(true);
  });

  it('errors when the configured agents list is empty and writes nothing', async () => {
    writeProject('agents: []\n');
    const err = await run('install', '--dir', tmp);
    expect(String(err)).toMatch(/No agents to install for/);
    expect(fs.existsSync(path.join(tmp, '.claude'))).toBe(false);
  });

  it('fail-fast on an unknown id in a comma list: installs nothing', async () => {
    const err = await run('install', '--agent', 'claude,nope', '--dir', tmp);
    expect(String(err)).toMatch(/Unknown agent "nope"/);
    expect(fs.existsSync(path.join(tmp, '.claude'))).toBe(false);
  });

  it('fans out to distinct dirs for [claude, codex], rendering each dialect', async () => {
    writeProject('agents:\n  - claude\n  - codex\n');
    await run('install', '--dir', tmp);

    const canonical = fs.readFileSync(path.join(promptsDir, 'ls-work.md'), 'utf8');

    // Claude: prefix stripped, identity content.
    const claudeFile = path.join(tmp, '.claude', 'commands', 'ls', 'work.md');
    expect(fs.existsSync(claudeFile)).toBe(true);
    expect(fs.readFileSync(claudeFile, 'utf8')).toBe(canonical);

    // Codex: ls- prefix kept, /ls: invocation rewritten to /ls-.
    const codexFile = path.join(tmp, '.codex', 'prompts', 'ls-work.md');
    expect(fs.existsSync(codexFile)).toBe(true);
    const codexContent = fs.readFileSync(codexFile, 'utf8');
    expect(codexContent).toBe(canonical.replace(/\/ls:/g, '/ls-'));
    expect(codexContent).toContain('/ls-work');
    expect(codexContent).not.toContain('/ls:');
  });
});
