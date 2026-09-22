import { describe, it, expect, vi, afterEach } from 'vitest';
import { EventEmitter } from 'node:events';
import { Readable } from 'node:stream';

// Mock child_process before importing wave-engine
vi.mock('node:child_process', () => ({
  spawnSync: vi.fn().mockReturnValue({ status: 0 }),
  spawn: vi.fn(),
}));

vi.mock('node:fs', async (importOriginal) => {
  const actual = await importOriginal<typeof import('node:fs')>();
  return { ...actual, mkdtempSync: vi.fn().mockReturnValue('/fake/tmp/litespec-wt-123') };
});

import { runWave } from '../../src/core/wave-engine.js';
import { spawnSync, spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';

const mockSpawnSync = vi.mocked(spawnSync);
const mockSpawn = vi.mocked(spawn);
const mockMkdtemp = vi.mocked(mkdtempSync);

function makeChild(exitCode: number, lines: string[] = []) {
  const child = new EventEmitter() as EventEmitter & {
    stdout: Readable;
    stderr: Readable;
  };
  child.stdout = new Readable({ read() {} });
  child.stderr = new Readable({ read() {} });
  // Emit lines and then close asynchronously
  setTimeout(() => {
    for (const line of lines) child.stdout.push(line + '\n');
    child.stdout.push(null);
    child.emit('close', exitCode);
  }, 5);
  return child;
}

afterEach(() => {
  vi.clearAllMocks();
});

describe('runWave', () => {
  it('returns empty result for empty workIds', async () => {
    const result = await runWave([], 'claude', '/repo');
    expect(result).toEqual({ succeeded: [], failed: [], branches: {} });
  });

  it('single-child fast-path: no worktree created, branches[id] = ""', async () => {
    mockSpawnSync.mockReturnValue({ status: 0 } as never);
    const result = await runWave(['work-a'], 'claude', '/repo');
    // spawnSync should have been called with litespec run-headless (not git worktree add)
    const gitCalls = mockSpawnSync.mock.calls.filter((c) => c[0] === 'git');
    expect(gitCalls).toHaveLength(0); // no git worktree add
    expect(result.branches['work-a']).toBe('');
    expect(result.succeeded).toContain('work-a');
  });

  it('single-child fast-path: failed exit code → id in failed', async () => {
    mockSpawnSync.mockReturnValue({ status: 1 } as never);
    const result = await runWave(['work-a'], 'claude', '/repo');
    expect(result.failed).toContain('work-a');
    expect(result.succeeded).not.toContain('work-a');
  });

  it('multi-child: branch names are litespec-worker/<id>, cleanup in finally', async () => {
    let callCount = 0;
    mockMkdtemp
      .mockReturnValueOnce('/fake/tmp/wt-a')
      .mockReturnValueOnce('/fake/tmp/wt-b');
    mockSpawnSync.mockReturnValue({ status: 0 } as never);
    mockSpawn.mockImplementation(() => makeChild(0) as never);

    const result = await runWave(['work-a', 'work-b'], 'claude', '/repo');

    expect(result.branches['work-a']).toBe('litespec-worker/work-a');
    expect(result.branches['work-b']).toBe('litespec-worker/work-b');

    // cleanup: git worktree remove called for each tmp dir
    const removeCalls = mockSpawnSync.mock.calls.filter(
      (c) => c[0] === 'git' && (c[1] as string[])?.includes('remove'),
    );
    expect(removeCalls).toHaveLength(2);
  });

  it('multi-child: output lines are prefixed with [<id>]', async () => {
    mockMkdtemp
      .mockReturnValueOnce('/fake/tmp/wt-a')
      .mockReturnValueOnce('/fake/tmp/wt-b');
    mockSpawnSync.mockReturnValue({ status: 0 } as never);

    const lines: string[] = [];
    const origWrite = process.stdout.write.bind(process.stdout);
    process.stdout.write = ((chunk: string) => {
      lines.push(chunk);
      return true;
    }) as typeof process.stdout.write;

    mockSpawn.mockImplementation(((_cmd: string, args: string[]) => {
      const idArg = (args as string[]).find((a) => a.startsWith('Run /ls:go on work '));
      const id = idArg?.replace('Run /ls:go on work ', '') ?? 'x';
      return makeChild(0, [`line from ${id}`]) as never;
    }) as typeof spawn);

    await runWave(['work-a', 'work-b'], 'claude', '/repo');
    process.stdout.write = origWrite;

    expect(lines.some((l) => l.includes('[work-a]'))).toBe(true);
    expect(lines.some((l) => l.includes('[work-b]'))).toBe(true);
  });
});
