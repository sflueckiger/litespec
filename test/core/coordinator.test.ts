import { describe, it, expect, vi, afterEach } from 'vitest';

vi.mock('node:child_process', () => ({
  spawnSync: vi.fn(),
}));

import { coordinatorMerge } from '../../src/core/coordinator.js';
import { spawnSync } from 'node:child_process';

const mockSpawnSync = vi.mocked(spawnSync);

function gitOk() { return { status: 0, stdout: '', stderr: '' }; }
function gitFail() { return { status: 1, stdout: '', stderr: 'conflict' }; }
function guardrailsOk() { return { status: 0, stdout: 'PASS', stderr: '' }; }
function guardrailsFail() { return { status: 1, stdout: '', stderr: 'FAIL' }; }

afterEach(() => {
  vi.clearAllMocks();
});

describe('coordinatorMerge', () => {
  it('all branches merge cleanly → halted: false, all merged', () => {
    // For each branch: git merge succeeds, guardrails pass
    mockSpawnSync.mockImplementation((cmd: string, args: string[]) => {
      if (cmd === 'git') return gitOk() as never;
      if (cmd === 'litespec') return guardrailsOk() as never;
      return gitOk() as never;
    });

    const result = coordinatorMerge(['branch-a', 'branch-b'], '/repo');
    expect(result.halted).toBe(false);
    expect(result.results.filter((r) => r.outcome === 'merged')).toHaveLength(2);
  });

  it('guardrail regression on 2nd branch → halted: true, haltedOn = 2nd branch', () => {
    let callIndex = 0;
    mockSpawnSync.mockImplementation((cmd: string) => {
      if (cmd === 'git') return gitOk() as never;
      if (cmd === 'litespec') {
        callIndex++;
        // 1st guardrails call (branch-a) passes; 2nd (branch-b) fails
        return (callIndex === 1 ? guardrailsOk() : guardrailsFail()) as never;
      }
      return gitOk() as never;
    });

    const result = coordinatorMerge(['branch-a', 'branch-b'], '/repo');
    expect(result.halted).toBe(true);
    expect(result.haltedOn).toBe('branch-b');
    expect(result.results[0].outcome).toBe('merged'); // branch-a was fine
    expect(result.results[1].outcome).toBe('halted');
    expect(result.results[1].reason).toMatch(/guardrail regression/);
  });

  it('overlapping conflict (both merge attempts fail) → halted: true with reason', () => {
    mockSpawnSync.mockImplementation((cmd: string) => {
      if (cmd === 'git') return gitFail() as never;
      return guardrailsOk() as never;
    });

    const result = coordinatorMerge(['conflict-branch'], '/repo');
    expect(result.halted).toBe(true);
    expect(result.haltedOn).toBe('conflict-branch');
    expect(result.results[0].reason).toMatch(/overlapping conflict/);
  });

  it('empty branch name (fast-path) → skipped, not in merged results', () => {
    mockSpawnSync.mockImplementation((cmd: string) => {
      if (cmd === 'git') return gitOk() as never;
      return guardrailsOk() as never;
    });

    const result = coordinatorMerge(['', 'real-branch'], '/repo');
    expect(result.halted).toBe(false);
    expect(result.results.find((r) => r.outcome === 'skipped')).toBeDefined();
    expect(result.results.find((r) => r.outcome === 'merged')?.branch).toBe('real-branch');
  });
});
