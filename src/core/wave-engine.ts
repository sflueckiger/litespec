import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createInterface } from 'node:readline';

export interface WaveResult {
  succeeded: string[];
  failed: string[];
  /** workId → git branch name (empty string for single-child fast-path) */
  branches: Record<string, string>;
}

const litspecBin = 'litespec';

function prompt(id: string): string {
  return `Run /ls:go on work ${id}`;
}

/**
 * Dispatch a wave of work ids as concurrent agent workers.
 *
 * Single-child fast-path: if workIds has exactly one entry, run the agent
 * inline in repoRoot with spawnSync (no worktree overhead, no branch).
 *
 * Multi-child: create a git worktree per child, spawn workers concurrently,
 * stream prefixed output, await all, then clean up worktrees. Branches remain
 * for the coordinator to merge.
 */
export async function runWave(
  workIds: string[],
  agentId: string,
  repoRoot: string,
): Promise<WaveResult> {
  if (workIds.length === 0) return { succeeded: [], failed: [], branches: {} };

  if (workIds.length === 1) {
    const id = workIds[0];
    const res = spawnSync(litspecBin, ['run-headless', agentId, prompt(id)], {
      stdio: 'inherit',
      cwd: repoRoot,
    });
    const ok = (res.status ?? 1) === 0;
    return {
      succeeded: ok ? [id] : [],
      failed: ok ? [] : [id],
      branches: { [id]: '' },
    };
  }

  // Multi-child: set up one worktree per child.
  const worktrees: Array<{ id: string; tmpDir: string; branchName: string }> = [];
  for (const id of workIds) {
    const tmpDir = mkdtempSync(path.join(tmpdir(), 'litespec-wt-'));
    const branchName = `litespec-worker/${id}`;
    spawnSync('git', ['worktree', 'add', tmpDir, '-b', branchName], { cwd: repoRoot });
    worktrees.push({ id, tmpDir, branchName });
  }

  const branches: Record<string, string> = {};
  for (const { id, branchName } of worktrees) {
    branches[id] = branchName;
  }

  const exitCodes: Record<string, number> = {};

  try {
    await Promise.all(
      worktrees.map(({ id, tmpDir }) =>
        new Promise<void>((resolve) => {
          const child = spawn(litspecBin, ['run-headless', agentId, prompt(id)], {
            cwd: tmpDir,
            stdio: ['ignore', 'pipe', 'pipe'],
          });

          const rl = createInterface({ input: child.stdout, terminal: false });
          rl.on('line', (line) => process.stdout.write(`[${id}] ${line}\n`));
          child.stderr.on('data', (chunk: Buffer) =>
            process.stdout.write(`[${id}] ${chunk.toString()}`),
          );

          child.on('close', (code) => {
            exitCodes[id] = code ?? 1;
            resolve();
          });
        }),
      ),
    );
  } finally {
    for (const { tmpDir } of worktrees) {
      spawnSync('git', ['worktree', 'remove', '--force', tmpDir], { cwd: repoRoot });
    }
  }

  return {
    succeeded: workIds.filter((id) => exitCodes[id] === 0),
    failed: workIds.filter((id) => exitCodes[id] !== 0),
    branches,
  };
}
