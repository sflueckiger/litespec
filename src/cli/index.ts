import { Command } from 'commander';
import { registerScaffoldCommand } from '../commands/scaffold.js';
import { registerNewCommand } from '../commands/new.js';
import { registerIndexCommand } from '../commands/index.js';
import { registerStatusCommand } from '../commands/status.js';
import { registerDraftCommand } from '../commands/draft.js';
import { registerGuardrailsCommand } from '../commands/guardrails.js';
import { registerDoneCommand } from '../commands/done.js';
import { registerInstallCommand } from '../commands/install.js';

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

  return program;
}

export async function runCli(argv: string[]): Promise<void> {
  await buildProgram().parseAsync(argv);
}
