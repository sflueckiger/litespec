import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import { runWave } from '../core/wave-engine.js';
import { emit, ctxOf } from '../core/output.js';

export function registerWaveRunCommand(program: Command): void {
  program
    .command('wave-run')
    .description('Run a wave of work ids as concurrent agent workers (plumbing)')
    .requiredOption('--works <ids>', 'comma-separated work ids to dispatch')
    .requiredOption('--agent <id>', 'agent id from the registry (e.g. claude)')
    .action(async (_opts: unknown, cmd: Command) => {
      const opts = cmd.opts<{ works: string; agent: string }>();
      const workIds = opts.works.split(',').map((s) => s.trim()).filter(Boolean);
      const root = requireRoot();
      const result = await runWave(workIds, opts.agent, root.projectDir);
      const human = [
        `succeeded: ${result.succeeded.join(', ') || '(none)'}`,
        `failed:    ${result.failed.join(', ') || '(none)'}`,
      ].join('\n');
      emit(ctxOf(cmd), human, result);
    });
}
