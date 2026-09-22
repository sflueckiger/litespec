import { spawnSync } from 'node:child_process';

export type MergeOutcome = 'merged' | 'halted' | 'skipped';

export interface BranchMergeResult {
  branch: string;
  outcome: MergeOutcome;
  reason?: string;
}

export interface CoordinatorResult {
  results: BranchMergeResult[];
  halted: boolean;
  haltedOn?: string;
}

function git(args: string[], cwd: string): { status: number; output: string } {
  const res = spawnSync('git', args, { cwd, encoding: 'utf8' });
  return {
    status: res.status ?? 1,
    output: ((res.stdout ?? '') + (res.stderr ?? '')).trim(),
  };
}

function litespecGuardrails(cwd: string): { passed: boolean; output: string } {
  const res = spawnSync('litespec', ['guardrails'], { cwd, encoding: 'utf8' });
  return {
    passed: (res.status ?? 1) === 0,
    output: ((res.stdout ?? '') + (res.stderr ?? '')).trim(),
  };
}

/**
 * Sequentially merge a list of worker branches back to the current branch.
 * Empty branch names (single-child fast-path) are skipped.
 *
 * Optimistic strategy: auto-resolve non-overlapping conflicts via `-X ours`;
 * halt on guardrail regression or overlapping conflicts.
 */
export function coordinatorMerge(branches: string[], repoRoot: string): CoordinatorResult {
  const results: BranchMergeResult[] = [];

  for (const branch of branches) {
    // Single-child fast-path: no worktree branch was created — nothing to merge.
    if (!branch) {
      results.push({ branch, outcome: 'skipped' });
      continue;
    }

    const mergeRes = git(['merge', '--no-edit', branch], repoRoot);

    if (mergeRes.status === 0) {
      // Merge succeeded — run guardrails.
      const guardrails = litespecGuardrails(repoRoot);
      if (guardrails.passed) {
        results.push({ branch, outcome: 'merged' });
        continue;
      }
      // Guardrail regression: revert and halt.
      git(['reset', '--hard', 'HEAD~1'], repoRoot);
      const reason = `guardrail regression: ${guardrails.output.slice(0, 200)}`;
      results.push({ branch, outcome: 'halted', reason });
      return { results, halted: true, haltedOn: branch };
    }

    // Merge failed — try auto-resolve via -X ours.
    git(['merge', '--abort'], repoRoot);
    const autoRes = git(['merge', '-s', 'recursive', '-X', 'ours', '--no-edit', branch], repoRoot);

    if (autoRes.status === 0) {
      const guardrails = litespecGuardrails(repoRoot);
      if (guardrails.passed) {
        results.push({ branch, outcome: 'merged' });
        continue;
      }
      git(['reset', '--hard', 'HEAD~1'], repoRoot);
      const reason = `guardrail regression after auto-resolve: ${guardrails.output.slice(0, 200)}`;
      results.push({ branch, outcome: 'halted', reason });
      return { results, halted: true, haltedOn: branch };
    }

    // Auto-resolve also failed — overlapping conflict; halt.
    git(['merge', '--abort'], repoRoot);
    const reason = `overlapping conflict merging ${branch}: ${autoRes.output.slice(0, 200)}`;
    results.push({ branch, outcome: 'halted', reason });
    return { results, halted: true, haltedOn: branch };
  }

  return { results, halted: false };
}
