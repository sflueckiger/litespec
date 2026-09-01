import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import { runGuardrails } from '../core/guardrails.js';
import { emit, ctxOf } from '../core/output.js';

export function registerGuardrailsCommand(program: Command): void {
  program
    .command('guardrails')
    .description('Run the guardrails enabled in litespec.yaml')
    .action(async (_opts, cmd: Command) => {
      const root = requireRoot();
      const run = await runGuardrails(root);
      const summary = run.results
        .map((r) => `  ${r.skipped ? '·' : r.ok ? '✓' : '✗'} ${r.name}${r.skipped ? ' (no command configured)' : ''}`)
        .join('\n');
      emit(
        ctxOf(cmd),
        (run.results.length ? `Guardrails:\n${summary}` : 'No guardrails enabled.') +
          (run.ok ? '' : '\nSome guardrails failed.'),
        run,
      );
      if (!run.ok) process.exitCode = 1;
    });
}
