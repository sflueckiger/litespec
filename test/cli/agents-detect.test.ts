import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../../src/cli/index.js';

let tmp: string;
let cwd: string;
let argv: string[];

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-detect-cli-'));
  cwd = process.cwd();
  argv = process.argv;
  process.chdir(tmp);
});

afterEach(() => {
  process.chdir(cwd);
  process.argv = argv;
  fs.rmSync(tmp, { recursive: true, force: true });
});

/** Run a CLI command capturing stdout; returns the captured text. */
async function capture(...args: string[]): Promise<string> {
  process.argv = ['node', 'litespec', ...args];
  let out = '';
  const original = process.stdout.write.bind(process.stdout);
  process.stdout.write = ((chunk: string | Uint8Array) => {
    out += chunk.toString();
    return true;
  }) as typeof process.stdout.write;
  try {
    await runCli(process.argv);
  } finally {
    process.stdout.write = original;
  }
  return out;
}

describe('agents detect', () => {
  it('reports claude from a .claude/ signal (JSON)', async () => {
    fs.mkdirSync(path.join(tmp, '.claude'));
    const out = await capture('agents', 'detect', tmp, '--json');
    expect(JSON.parse(out)).toMatchObject({ detected: ['claude'] });
  });

  it('reports an empty list when no signals are present (JSON)', async () => {
    const out = await capture('agents', 'detect', tmp, '--json');
    expect(JSON.parse(out)).toMatchObject({ detected: [] });
  });
});
