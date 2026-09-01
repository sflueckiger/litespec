import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../../src/cli/index.js';
import { rootFor, type Root } from '../../src/core/paths.js';
import { addNote, readNotes } from '../../src/core/notes.js';
import { readFrontmatter } from '../../src/core/frontmatter.js';
import { WorkFrontmatter } from '../../src/core/schemas.js';

let tmp: string;
let root: Root;
let cwd: string;
let argv: string[];

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-covers-'));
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

/** The single work dir under wip/ (tests create exactly one). */
function workDir(): string | undefined {
  const entries = fs.existsSync(root.wip) ? fs.readdirSync(root.wip) : [];
  return entries.length ? path.join(root.wip, entries[0]) : undefined;
}

describe('new work --covers', () => {
  it('resolves the covered notes and records them on the work frontmatter', async () => {
    const a = addNote(root, 'followup', 'covered note', 'x');
    addNote(root, 'idea', 'untouched note', 'y');

    await run('new', 'work', 'sample', '--covers', String(a.id));

    // The covered note is gone; the other remains.
    const remaining = readNotes(root).map((n) => n.text);
    expect(remaining).toEqual(['untouched note']);

    // The work records what it was born to cover.
    const dir = workDir();
    expect(dir).toBeDefined();
    const { data } = readFrontmatter(path.join(dir!, 'brief.md'), WorkFrontmatter);
    expect(data.covers).toEqual([a.id]);
  });

  it('leaves notes untouched and adds no covers key when --covers is absent', async () => {
    addNote(root, 'followup', 'still here', 'x');

    await run('new', 'work', 'sample');

    expect(readNotes(root).map((n) => n.text)).toEqual(['still here']);
    const { data } = readFrontmatter(path.join(workDir()!, 'brief.md'), WorkFrontmatter);
    expect(data.covers).toBeUndefined();
  });

  it('rejects a missing note id and creates no work', async () => {
    const err = await run('new', 'work', 'sample', '--covers', '999');
    expect(String(err)).toMatch(/No note\(s\) found: #999/);
    expect(workDir()).toBeUndefined();
  });
});
