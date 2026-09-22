import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { runCli } from '../../src/cli/index.js';
import { AGENTS } from '../../src/core/agents.js';

let cwd: string;
let argv: string[];

beforeEach(() => {
  cwd = process.cwd();
  argv = process.argv;
});

afterEach(() => {
  process.chdir(cwd);
  process.argv = argv;
  vi.restoreAllMocks();
});

describe('run-headless command', () => {
  it('throws on unknown agent id', async () => {
    process.argv = ['node', 'litespec', 'run-headless', 'badagent', 'some prompt'];
    await expect(runCli(process.argv)).rejects.toThrow(/Unknown agent "badagent"/);
  });

  it('builds the correct argv from the registry for claude', () => {
    const argv = AGENTS.claude.headlessRun('do the thing');
    expect(argv).toEqual(['claude', '-p', 'do the thing']);
  });

  it('builds the correct argv from the registry for codex', () => {
    const argv = AGENTS.codex.headlessRun('do the thing');
    expect(argv).toEqual(['codex', 'exec', 'do the thing']);
  });
});
