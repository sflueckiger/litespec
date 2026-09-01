import { spawn } from 'node:child_process';
import type { Root } from './paths.js';
import { readConfig } from './config.js';

export interface GuardrailResult {
  name: string;
  command: string;
  ok: boolean;
  skipped: boolean;
  output: string; // captured stdout+stderr, trimmed to a tail (empty when skipped)
  durationMs: number;
}

/** Keep only the last `n` lines — the debrief records a tail, not full output. */
function tail(text: string, n = 25): string {
  const lines = text.split('\n');
  return lines.length <= n ? text.trim() : lines.slice(-n).join('\n').trim();
}

export interface GuardrailRun {
  results: GuardrailResult[];
  ok: boolean;
  blocked: boolean; // failed AND block_on_fail is on
}

function runOne(name: string, command: string, root: Root): Promise<GuardrailResult> {
  if (!command) {
    return Promise.resolve({ name, command, ok: true, skipped: true, output: '', durationMs: 0 });
  }
  // Guardrail commands (tests) run at the project root, not the litespec/ dir.
  // Tee: stream each chunk live so long runs don't look hung, while accumulating a
  // buffer so the debrief can still record a per-guardrail tail.
  const started = Date.now();
  return new Promise<GuardrailResult>((resolve) => {
    const child = spawn(command, { cwd: root.projectDir, shell: true });
    let buf = '';
    child.stdout.on('data', (chunk) => {
      const s = chunk.toString();
      buf += s;
      process.stdout.write(s);
    });
    child.stderr.on('data', (chunk) => {
      const s = chunk.toString();
      buf += s;
      process.stderr.write(s);
    });
    const done = (ok: boolean) =>
      resolve({ name, command, ok, skipped: false, output: tail(buf), durationMs: Date.now() - started });
    child.on('close', (code) => done(code === 0));
    child.on('error', (err) => {
      const s = String(err.message ?? err);
      buf += s;
      process.stderr.write(s);
      done(false);
    });
  });
}

/** Run the guardrails enabled in litespec.yaml. */
export async function runGuardrails(root: Root): Promise<GuardrailRun> {
  const cfg = readConfig(root);
  const results: GuardrailResult[] = [];
  // Sequential (await each) so unit/api/e2e streams don't interleave and order holds.
  if (cfg.guardrails.unit) results.push(await runOne('unit', cfg.commands.unit, root));
  if (cfg.guardrails.api) results.push(await runOne('api', cfg.commands.api, root));
  if (cfg.guardrails.e2e) results.push(await runOne('e2e', cfg.commands.e2e, root));

  const ok = results.every((r) => r.ok);
  return { results, ok, blocked: !ok && cfg.guardrails.block_on_fail };
}
