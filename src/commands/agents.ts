import path from 'node:path';
import type { Command } from 'commander';
import { detectAgents } from '../core/agents.js';
import { emit, ctxOf } from '../core/output.js';

export function registerAgentsCommand(program: Command): void {
  const agents = program.command('agents').description('Inspect agent targets');

  agents
    .command('detect [dir]')
    .description('Report which agents this repo shows signals for')
    .action((dir: string | undefined, _opts: unknown, cmd: Command) => {
      const projectDir = path.resolve(dir ?? process.cwd());
      const detected = detectAgents(projectDir);
      emit(
        ctxOf(cmd),
        detected.length
          ? `Detected agent(s): ${detected.join(', ')}`
          : 'No agent signals detected.',
        { detected },
      );
    });
}
