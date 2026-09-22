import { spawnSync } from 'node:child_process';
import type { Command } from 'commander';
import { getAgent } from '../core/agents.js';

export function registerRunHeadlessCommand(program: Command): void {
  program
    .command('run-headless <agent-id> <prompt>')
    .description('Spawn an agent headlessly with a prompt (plumbing — used by wave engine)')
    .action((agentId: string, prompt: string) => {
      const agent = getAgent(agentId);
      const [cmd, ...args] = agent.headlessRun(prompt);
      const res = spawnSync(cmd, args, { stdio: 'inherit' });
      process.exit(res.status ?? 1);
    });
}
