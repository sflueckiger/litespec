import { spawnSync } from 'node:child_process';
import type { Root } from './paths.js';
import { readConfig } from './config.js';

export interface GuardrailResult {
  name: string;
  command: string;
  ok: boolean;
  skipped: boolean;
}

export interface GuardrailRun {
  results: GuardrailResult[];
  ok: boolean;
  blocked: boolean; // failed AND block_on_fail is on
}

function runOne(name: string, command: string, root: Root): GuardrailResult {
  if (!command) return { name, command, ok: true, skipped: true };
  // Guardrail commands (tests) run at the project root, not the litespec/ dir.
  const res = spawnSync(command, { cwd: root.projectDir, shell: true, stdio: 'inherit' });
  return { name, command, ok: res.status === 0, skipped: false };
}

/** Run the guardrails enabled in litespec.yaml. */
export function runGuardrails(root: Root): GuardrailRun {
  const cfg = readConfig(root);
  const results: GuardrailResult[] = [];
  if (cfg.guardrails.unit) results.push(runOne('unit', cfg.commands.unit, root));
  if (cfg.guardrails.api) results.push(runOne('api', cfg.commands.api, root));
  if (cfg.guardrails.e2e) results.push(runOne('e2e', cfg.commands.e2e, root));

  const ok = results.every((r) => r.ok);
  return { results, ok, blocked: !ok && cfg.guardrails.block_on_fail };
}
