import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Command } from 'commander';
import { emit, ctxOf } from '../core/output.js';
import { getAgent, knownAgentIds, type AgentTarget } from '../core/agents.js';
import { findRoot } from '../core/paths.js';
import { readConfig } from '../core/config.js';

/** Locate the `prompts/` dir shipped with the litespec package. */
function packagePromptsDir(): string {
  // Compiled: dist/commands/install.js -> package root is ../../. Dev (tsx):
  // src/commands/install.ts -> also ../../. Both resolve to the package root.
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, '..', '..', 'prompts');
}

/**
 * Which agents to install for: an explicit `--agent` list overrides; otherwise the
 * `agents:` set in litespec.yaml; otherwise (no litespec project) today's default.
 * Validates every id up front so an unknown one installs nothing.
 */
function resolveAgents(flag: string | undefined, project: string): AgentTarget[] {
  let ids: string[];
  if (flag) {
    ids = flag.split(',').map((s) => s.trim()).filter(Boolean);
  } else {
    const root = findRoot(project);
    ids = root ? readConfig(root).agents : ['claude'];
  }
  if (ids.length === 0) {
    throw new Error(`No agents to install for. Set 'agents:' in litespec.yaml or pass --agent.`);
  }
  return ids.map(getAgent);
}

export function registerInstallCommand(program: Command): void {
  program
    .command('install')
    .description('Install the /ls:* prompts into the configured agent(s)')
    .option(
      '--agent <agents>',
      `comma-separated target agents: ${knownAgentIds().join(', ')} (default: agents in litespec.yaml, else claude)`,
    )
    .option('--dir <dir>', 'project dir to install into', process.cwd())
    .action((opts: { agent?: string; dir: string }, cmd: Command) => {
      const project = path.resolve(opts.dir);
      const agents = resolveAgents(opts.agent, project);
      const src = packagePromptsDir();
      const prompts = fs
        .readdirSync(src)
        .filter((f) => f.startsWith('ls-') && f.endsWith('.md'));
      if (prompts.length === 0) throw new Error(`No prompts found in ${src}`);

      const results = agents.map((agent) => {
        const destDir = path.join(project, agent.commandDir);
        fs.mkdirSync(destDir, { recursive: true });
        const installed = prompts.map((file) => {
          const dest = path.join(destDir, agent.installedName(file));
          fs.writeFileSync(dest, agent.render(fs.readFileSync(path.join(src, file), 'utf8')));
          return path.relative(project, dest);
        });
        return { id: agent.id, note: agent.note, installed };
      });

      const human = results
        .map(
          ({ id, note, installed }) =>
            `Installed ${installed.length} prompt(s) for ${id}:\n` +
            installed.map((f) => `  ${f}`).join('\n') +
            `\n${note}`,
        )
        .join('\n\n');
      emit(ctxOf(cmd), human, {
        agents: results.map(({ id, installed }) => ({ agent: id, installed })),
      });
    });
}
