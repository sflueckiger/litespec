import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rootFor, type Root } from '../../src/core/paths.js';
import { runGuardrails } from '../../src/core/guardrails.js';

let tmp: string;
let root: Root;

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-guardrails-'));
  root = rootFor(tmp);
  fs.mkdirSync(root.dir, { recursive: true });
});

afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

/** Write litespec.yaml enabling only the unit guardrail with the given command. */
function writeConfig(unitCmd: string, blockOnFail = true): void {
  fs.writeFileSync(
    root.config,
    `guardrails:\n  unit: true\n  block_on_fail: ${blockOnFail}\ncommands:\n  unit: "${unitCmd}"\n`,
  );
}

/** Run guardrails while capturing what gets streamed to stdout. */
async function runCapturing(): Promise<{ run: Awaited<ReturnType<typeof runGuardrails>>; streamed: string }> {
  let streamed = '';
  const original = process.stdout.write.bind(process.stdout);
  process.stdout.write = ((chunk: unknown): boolean => {
    streamed += String(chunk);
    return true;
  }) as typeof process.stdout.write;
  try {
    const run = await runGuardrails(root);
    return { run, streamed };
  } finally {
    process.stdout.write = original;
  }
}

describe('runGuardrails (tee: stream live + capture tail)', () => {
  it('captures a passing command output into the result tail', async () => {
    // Node emits the marker; a script file keeps the yaml command free of quotes.
    fs.writeFileSync(path.join(tmp, 'emit.js'), "process.stdout.write('hello-guardrail\\n');");
    writeConfig('node emit.js');

    const { run } = await runCapturing();
    expect(run.ok).toBe(true);
    expect(run.results[0]).toMatchObject({ name: 'unit', skipped: false });
    expect(run.results[0].output).toContain('hello-guardrail');
  });

  it('streams the same output live (echoed to stdout, not only captured)', async () => {
    fs.writeFileSync(path.join(tmp, 'emit.js'), "process.stdout.write('hello-guardrail\\n');");
    writeConfig('node emit.js');

    const { streamed } = await runCapturing();
    expect(streamed).toContain('hello-guardrail');
  });

  it('marks a non-zero exit as failed and blocks when block_on_fail is on', async () => {
    fs.writeFileSync(path.join(tmp, 'fail.js'), 'process.exit(1);');
    writeConfig('node fail.js', true);

    const { run } = await runCapturing();
    expect(run.results[0].ok).toBe(false);
    expect(run.ok).toBe(false);
    expect(run.blocked).toBe(true);
  });

  it('skips an empty command without running anything', async () => {
    writeConfig('');

    const { run } = await runCapturing();
    expect(run.results[0]).toMatchObject({ name: 'unit', skipped: true, output: '' });
    expect(run.ok).toBe(true);
  });
});
