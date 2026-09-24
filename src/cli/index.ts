import { Command } from 'commander';
import { pathToFileURL } from 'node:url';
import { registerScaffoldCommand } from '../commands/scaffold.js';
import { registerNewCommand } from '../commands/new.js';
import { registerIndexCommand } from '../commands/index.js';
import { registerStatusCommand } from '../commands/status.js';
import { registerDraftCommand } from '../commands/draft.js';
import { registerGuardrailsCommand } from '../commands/guardrails.js';
import { registerDoneCommand } from '../commands/done.js';
import { registerInstallCommand } from '../commands/install.js';
import { registerNoteCommand } from '../commands/note.js';
import { registerAgentsCommand } from '../commands/agents.js';
import { registerWaveGroupsCommand } from '../commands/wave-groups.js';
import { registerPackageStatusCommand } from '../commands/package-status.js';
import { registerRunHeadlessCommand } from '../commands/run-headless.js';
import { registerWaveRunCommand } from '../commands/wave-run.js';
import { registerCoordinatorMergeCommand } from '../commands/coordinator-merge.js';
import { registerBackfillCommand } from '../commands/backfill.js';

export function buildProgram(): Command {
  const program = new Command();
  program
    .name('litespec')
    .description('litespec — a lightweight, spec-driven workflow for AI-assisted development')
    .option('--json', 'machine-readable JSON output (for agents)', false)
    .enablePositionalOptions();

  registerScaffoldCommand(program);
  registerNewCommand(program);
  registerIndexCommand(program);
  registerStatusCommand(program);
  registerDraftCommand(program);
  registerGuardrailsCommand(program);
  registerDoneCommand(program);
  registerInstallCommand(program);
  registerNoteCommand(program);
  registerAgentsCommand(program);
  registerWaveGroupsCommand(program);
  registerPackageStatusCommand(program);
  registerRunHeadlessCommand(program);
  registerWaveRunCommand(program);
  registerCoordinatorMergeCommand(program);
  registerBackfillCommand(program);

  // Make --json recognised at every level so it can appear after subcommands.
  addJsonEverywhere(program);
  return program;
}

/** Register --json on every subcommand (root already has it) so it's never "unknown". */
function addJsonEverywhere(cmd: Command): void {
  for (const sub of cmd.commands) {
    if (!sub.options.some((o) => o.long === '--json')) {
      sub.option('--json', 'machine-readable JSON output (for agents)');
    }
    addJsonEverywhere(sub);
  }
}

export async function runCli(argv: string[]): Promise<void> {
  await buildProgram().parseAsync(argv);
}

// Run the CLI when this module is the executed entry point (dev: `tsx
// src/cli/index.ts`, or the bin launcher's source path). No-op when imported
// (tests, or the bin's compiled-dist path).
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli(process.argv).catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
