import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../../src/cli/index.js';
import { writeFrontmatter } from '../../src/core/frontmatter.js';

const ID = '0099-sample-work';

let tmp: string;
let cwd: string;
let argv: string[];

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-done-'));
  // Minimal litespec root so requireRoot()/findRoot() resolve from cwd.
  fs.mkdirSync(path.join(tmp, 'litespec'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'litespec', 'litespec.yaml'), 'guardrails:\n  unit: true\n');
  // Seed an implemented wip work for `done` to finalise.
  const wipDir = path.join(tmp, 'litespec', 'wip', ID);
  fs.mkdirSync(wipDir, { recursive: true });
  writeFrontmatter(
    path.join(wipDir, 'brief.md'),
    { id: ID, title: 'Sample work', type: 'change', status: 'implemented', apps: [], desc: 'a sample' },
    '## Why\nseed\n',
  );
  cwd = process.cwd();
  argv = process.argv;
  process.chdir(tmp);
});

afterEach(() => {
  process.chdir(cwd);
  process.argv = argv;
  fs.rmSync(tmp, { recursive: true, force: true });
});

/** Run a CLI command, suppressing stdout so `emit` output doesn't pollute logs. */
async function run(...args: string[]): Promise<void> {
  process.argv = ['node', 'litespec', ...args];
  const original = process.stdout.write.bind(process.stdout);
  process.stdout.write = (() => true) as typeof process.stdout.write;
  try {
    await runCli(process.argv);
  } finally {
    process.stdout.write = original;
  }
}

describe('litespec done — debrief.md write wiring', () => {
  it('writes done/<id>/debrief.md with the audit record', async () => {
    await run('done', ID, '--skip-guardrails');

    const debriefFile = path.join(tmp, 'litespec', 'done', ID, 'debrief.md');
    expect(fs.existsSync(debriefFile)).toBe(true);

    const content = fs.readFileSync(debriefFile, 'utf8');
    expect(content).toContain(`# Debrief — ${ID}`);
    expect(content).toContain('**Finalised:**');
    expect(content).toContain('## Guardrails');
    expect(content).toContain('## Transition');
    expect(content).toContain('## Recap');
    // We skipped guardrails, so the renderer's run===null branch must show:
    expect(content).toContain('Guardrails were **skipped**');
  });

  it('promotes the spec and removes the work from wip/', async () => {
    await run('done', ID, '--skip-guardrails');

    expect(fs.existsSync(path.join(tmp, 'litespec', 'wip', ID))).toBe(false);
    expect(fs.existsSync(path.join(tmp, 'litespec', 'scope', `${ID}.spec.md`))).toBe(true);
  });
});
