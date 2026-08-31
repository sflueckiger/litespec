import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Command } from 'commander';
import { emit, ctxOf } from '../core/output.js';

/** Locate the `prompts/` dir shipped with the litespec package. */
function packagePromptsDir(): string {
  // Compiled: dist/commands/install.js -> package root is ../../. Dev (tsx):
  // src/commands/install.ts -> also ../../. Both resolve to the package root.
  const here = path.dirname(fileURLToPath(import.meta.url));
  return path.resolve(here, '..', '..', 'prompts');
}

interface Target {
  /** Directory the prompts are copied into, relative to the project. */
  dir: (project: string) => string;
  /** Map a prompt filename (ls-onboard.md) to its installed filename. */
  rename: (file: string) => string;
  note: string;
}

/**
 * Supported agents. Claude Code reads slash commands from
 * `.claude/commands/<ns>/<name>.md`, invoked as `/<ns>:<name>` — so
 * `ls-onboard.md` installs to `.claude/commands/ls/onboard.md` -> `/ls:onboard`.
 */
const TARGETS: Record<string, Target> = {
  claude: {
    dir: (project) => path.join(project, '.claude', 'commands', 'ls'),
    rename: (file) => file.replace(/^ls-/, ''),
    note: 'Invoke as /ls:<name> in Claude Code.',
  },
};

export function registerInstallCommand(program: Command): void {
  program
    .command('install')
    .description('Install the /ls:* prompts into an agent (default: claude)')
    .option('--agent <agent>', `target agent: ${Object.keys(TARGETS).join(', ')}`, 'claude')
    .option('--dir <dir>', 'project dir to install into', process.cwd())
    .action((opts: { agent: string; dir: string }, cmd: Command) => {
      const target = TARGETS[opts.agent];
      if (!target) {
        throw new Error(
          `Unknown agent "${opts.agent}". Supported: ${Object.keys(TARGETS).join(', ')}`,
        );
      }
      const project = path.resolve(opts.dir);
      const src = packagePromptsDir();
      const prompts = fs
        .readdirSync(src)
        .filter((f) => f.startsWith('ls-') && f.endsWith('.md'));
      if (prompts.length === 0) throw new Error(`No prompts found in ${src}`);

      const destDir = target.dir(project);
      fs.mkdirSync(destDir, { recursive: true });
      const installed: string[] = [];
      for (const file of prompts) {
        const dest = path.join(destDir, target.rename(file));
        fs.copyFileSync(path.join(src, file), dest);
        installed.push(path.relative(project, dest));
      }

      emit(
        ctxOf(cmd),
        `Installed ${installed.length} prompt(s) for ${opts.agent}:\n` +
          installed.map((f) => `  ${f}`).join('\n') +
          `\n${target.note}`,
        { agent: opts.agent, installed },
      );
    });
}
