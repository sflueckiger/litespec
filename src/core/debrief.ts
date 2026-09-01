/**
 * Renders `done/<id>/debrief.md` — the verbose audit record written when a work is
 * finalised. Pure: the CLI (`commands/done.ts`) supplies the deterministic facts and
 * writes the result; `/ls:done` fills the judgement placeholders afterwards.
 */
import type { WorkFrontmatter } from './schemas.js';
import type { GuardrailRun } from './guardrails.js';

export interface DebriefInput {
  id: string;
  fm: WorkFrontmatter;
  finalisedAt: string; // ISO 8601
  guardrails: GuardrailRun | null; // null when the run was skipped (--skip-guardrails)
  specPath: string;
  archivePath: string;
}

function guardrailsSection(run: GuardrailRun | null): string {
  if (run === null) {
    return 'Guardrails were **skipped** (`--skip-guardrails`) for this finalisation.';
  }
  if (run.results.length === 0) {
    return '_No guardrails enabled in `litespec.yaml`._';
  }
  return run.results
    .map((r) => {
      const status = r.skipped ? 'SKIPPED' : r.ok ? 'PASS' : 'FAIL';
      const head = `### ${r.name} — ${status} (${r.durationMs}ms)`;
      const cmd = r.command ? `- command: \`${r.command}\`` : '- command: _(none configured)_';
      const out = r.output ? `\n\n\`\`\`\n${r.output}\n\`\`\`` : '';
      return `${head}\n${cmd}${out}`;
    })
    .join('\n\n');
}

export function renderDebrief(input: DebriefInput): string {
  const { id, fm, finalisedAt, guardrails, specPath, archivePath } = input;
  const apps = fm.apps.length ? fm.apps.join(', ') : '_none_';
  return `# Debrief — ${id}

> Audit record written by \`litespec done\`. Rarely read; kept for the trail.

**Finalised:** ${finalisedAt}

## Work
- **id:** ${id}
- **title:** ${fm.title}
- **type:** ${fm.type}
- **apps:** ${apps}

## Guardrails
${guardrailsSection(guardrails)}

## New coverage added by this work
<!-- ls-done fills: the specific new tests / guardrail cases this work added
     (or "none — exempt/prompt-only") -->

## Transition
- **promoted spec:** ${specPath}
- **archived to:** ${archivePath}

## Recap
<!-- ls-done fills: the judgement prose — what actually shipped and why it matters -->
`;
}
