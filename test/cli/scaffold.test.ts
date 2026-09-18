import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../../src/cli/index.js';
import { rootFor, type Root } from '../../src/core/paths.js';
import { readConfig } from '../../src/core/config.js';

let tmp: string;
let root: Root;
let cwd: string;
let argv: string[];

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-scaffold-'));
  root = rootFor(tmp);
  cwd = process.cwd();
  argv = process.argv;
  process.chdir(tmp);
});

afterEach(() => {
  process.chdir(cwd);
  process.argv = argv;
  fs.rmSync(tmp, { recursive: true, force: true });
});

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

describe('scaffold --agents', () => {
  it('persists the chosen agents into litespec.yaml', async () => {
    await run('scaffold', tmp, '--agents', 'claude,codex');
    expect(readConfig(root).agents).toEqual(['claude', 'codex']);
  });

  it('defaults to [claude] when --agents is omitted', async () => {
    await run('scaffold', tmp);
    expect(readConfig(root).agents).toEqual(['claude']);
  });
});
