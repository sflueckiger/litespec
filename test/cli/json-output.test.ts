import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Command } from 'commander';
import { buildProgram, runCli } from '../../src/cli/index.js';

let tmp: string;
let cwd: string;
let argv: string[];

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-json-'));
  // Minimal litespec root marker so requireRoot()/findRoot() resolve from cwd.
  fs.mkdirSync(path.join(tmp, 'litespec'), { recursive: true });
  fs.writeFileSync(path.join(tmp, 'litespec', 'litespec.yaml'), 'guardrails:\n  unit: true\n');
  cwd = process.cwd();
  argv = process.argv;
  process.chdir(tmp);
});

afterEach(() => {
  process.chdir(cwd);
  process.argv = argv;
  fs.rmSync(tmp, { recursive: true, force: true });
});

/**
 * Drive the real commander entrypoint. ctxOf reads the global process.argv (not
 * the parsed argv), so we set it to the same invocation. Captures stdout and
 * restores the write stub before returning.
 */
async function runJson(...args: string[]): Promise<string> {
  process.argv = ['node', 'litespec', ...args];
  let out = '';
  const original = process.stdout.write.bind(process.stdout);
  process.stdout.write = ((chunk: unknown): boolean => {
    out += String(chunk);
    return true;
  }) as typeof process.stdout.write;
  try {
    await runCli(process.argv);
  } finally {
    process.stdout.write = original;
  }
  return out;
}

/** Every command (recursively) must expose a --json option. */
function eachCommand(cmd: Command, visit: (c: Command) => void): void {
  for (const sub of cmd.commands) {
    visit(sub);
    eachCommand(sub, visit);
  }
}

describe('--json everywhere (commander wiring)', () => {
  it('registers --json on the root program and every (nested) subcommand', () => {
    const program = buildProgram();
    expect(program.options.some((o) => o.long === '--json')).toBe(true);

    const missing: string[] = [];
    eachCommand(program, (c) => {
      if (!c.options.some((o) => o.long === '--json')) missing.push(c.name());
    });
    expect(missing).toEqual([]);
  });

  it('accepts --json after a subcommand and emits parseable JSON', async () => {
    await runJson('note', 'add', 'first note', '--from', '0014');
    await runJson('note', 'add', 'second idea', '--kind', 'idea', '--from', 'discussion');

    const out = await runJson('note', 'list', '--json');
    const parsed = JSON.parse(out);
    expect(Array.isArray(parsed)).toBe(true);
    expect(parsed).toHaveLength(2);
    expect(parsed.map((n: { text: string }) => n.text)).toEqual(
      expect.arrayContaining(['first note', 'second idea']),
    );
  });

  it('emits human text (not JSON) when --json is absent', async () => {
    await runJson('note', 'add', 'lonely note', '--from', '0014');

    const out = await runJson('note', 'list');
    expect(out).toContain('lonely note');
    let parsedAsData = false;
    try {
      const v = JSON.parse(out);
      parsedAsData = typeof v === 'object' && v !== null;
    } catch {
      parsedAsData = false;
    }
    expect(parsedAsData).toBe(false);
  });
});
