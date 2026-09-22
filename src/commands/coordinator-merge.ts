import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import { coordinatorMerge } from '../core/coordinator.js';
import { emit, ctxOf } from '../core/output.js';

export function registerCoordinatorMergeCommand(program: Command): void {
  program
    .command('coordinator-merge <branches...>')
    .description('Merge parallel worker branches back to current branch (optimistic)')
    .action((branches: string[], _opts: unknown, cmd: Command) => {
      const root = requireRoot();
      const result = coordinatorMerge(branches, root.projectDir);

      if (result.halted) {
        const halted = result.results.find((r) => r.outcome === 'halted');
        const human = [
          `HALTED on branch: ${result.haltedOn}`,
          `Reason: ${halted?.reason ?? 'unknown'}`,
          '',
          'To recover:',
          '  1. Resolve the issue manually.',
          `  2. Re-run: litespec coordinator-merge ${result.haltedOn}`,
          '  3. Or abort: git merge --abort',
        ].join('\n');
        emit(ctxOf(cmd), human, result);
        return;
      }

      const merged = result.results.filter((r) => r.outcome === 'merged').map((r) => r.branch);
      const skipped = result.results.filter((r) => r.outcome === 'skipped').length;
      const human = [
        `Merged ${merged.length} branch(es): ${merged.join(', ')}`,
        skipped ? `Skipped ${skipped} (single-child fast-path, no branch).` : '',
      ]
        .filter(Boolean)
        .join('\n');
      emit(ctxOf(cmd), human, result);
    });
}
