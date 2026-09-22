import fs from 'node:fs';
import path from 'node:path';

/**
 * The agent registry — the single source of truth for the AI agents litespec can
 * be optimised for. Each entry knows where that agent reads its command/skill
 * files, how to name them, how to render the canonical `prompts/ls-*.md` into
 * that agent's dialect, and which repo signals indicate it's in use. Adding an
 * agent = adding an entry here.
 */
export interface AgentTarget {
  id: string;
  /** Dir (relative to the project root) this agent reads its command/skill files from. */
  commandDir: string;
  /** Map a canonical prompt filename (`ls-work.md`) to this agent's installed name. */
  installedName: (promptFile: string) => string;
  /**
   * Transform canonical prompt content into this agent's dialect — invocation
   * syntax, tool names, capability caveats. Identity for Claude (prompts are
   * already Claude-native); this is the overlay seam other agents fill.
   */
  render: (canonical: string) => string;
  /** Human hint shown after install. */
  note: string;
  /** Project-relative path signals — any one present means the repo uses this agent. */
  detect: string[];
  /** Return the argv array to spawn this agent headlessly with a prompt string. */
  headlessRun: (prompt: string) => string[];
}

export const AGENTS: Record<string, AgentTarget> = {
  claude: {
    id: 'claude',
    commandDir: '.claude/commands/ls',
    installedName: (f) => f.replace(/^ls-/, ''),
    render: (c) => c, // Claude prompts are already Claude-native → passthrough
    note: 'Invoke as /ls:<name> in Claude Code.',
    detect: ['.claude', 'CLAUDE.md'],
    headlessRun: (prompt) => ['claude', '-p', prompt],
  },
  codex: {
    id: 'codex',
    commandDir: '.codex/prompts',
    installedName: (f) => f, // Codex has no command namespace → keep ls- prefix (/ls-<name>)
    render: (c) => c.replace(/\/ls:/g, '/ls-'), // Claude /ls:work → Codex /ls-work
    note: 'Invoke as /ls-<name> in Codex.',
    detect: ['AGENTS.md', '.codex'],
    headlessRun: (prompt) => ['codex', 'exec', prompt],
  },
};

/** The ids of every known agent. */
export function knownAgentIds(): string[] {
  return Object.keys(AGENTS);
}

/** Look up an agent by id, throwing a clear error if it isn't known. */
export function getAgent(id: string): AgentTarget {
  const agent = AGENTS[id];
  if (!agent) {
    throw new Error(`Unknown agent "${id}". Supported: ${knownAgentIds().join(', ')}`);
  }
  return agent;
}

/**
 * The ids of agents whose signals are present under `projectDir` (registry order,
 * deduped). Read-only heuristic for onboarding — never guesses beyond the declared
 * `detect` signals, and does not require an initialised litespec project.
 */
export function detectAgents(projectDir: string): string[] {
  return Object.values(AGENTS)
    .filter((a) => a.detect.some((sig) => fs.existsSync(path.join(projectDir, sig))))
    .map((a) => a.id);
}
