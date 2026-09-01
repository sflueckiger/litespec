import { describe, it, expect } from 'vitest';
import { renderDebrief, type DebriefInput } from '../../src/core/debrief.js';
import type { GuardrailRun } from '../../src/core/guardrails.js';
import type { WorkFrontmatter } from '../../src/core/schemas.js';

const fm: WorkFrontmatter = {
  id: '0013-done-debrief',
  title: 'Write a debrief.md audit record on :done',
  type: 'feature',
  status: 'done',
  apps: ['cli', 'prompts'],
  desc: 'audit record',
};

const run: GuardrailRun = {
  ok: true,
  blocked: false,
  results: [
    { name: 'unit', command: 'npm test', ok: true, skipped: false, output: 'Tests 18 passed (18)', durationMs: 311 },
    { name: 'api', command: '', ok: true, skipped: true, output: '', durationMs: 0 },
  ],
};

const base: DebriefInput = {
  id: '0013-done-debrief',
  fm,
  finalisedAt: '2026-09-01T13:06:30.000Z',
  guardrails: run,
  specPath: 'scope/0013-done-debrief.spec.md',
  archivePath: 'done/0013-done-debrief',
};

describe('renderDebrief', () => {
  it('renders the heading, timestamp and identity', () => {
    const md = renderDebrief(base);
    expect(md).toContain('# Debrief — 0013-done-debrief');
    expect(md).toContain('**Finalised:** 2026-09-01T13:06:30.000Z');
    expect(md).toContain('**title:** Write a debrief.md audit record on :done');
    expect(md).toContain('**type:** feature');
    expect(md).toContain('**apps:** cli, prompts');
  });

  it('lists each guardrail with status, duration and output tail', () => {
    const md = renderDebrief(base);
    expect(md).toContain('### unit — PASS (311ms)');
    expect(md).toContain('command: `npm test`');
    expect(md).toContain('Tests 18 passed (18)');
    expect(md).toContain('### api — SKIPPED (0ms)');
  });

  it('records the transition paths', () => {
    const md = renderDebrief(base);
    expect(md).toContain('**promoted spec:** scope/0013-done-debrief.spec.md');
    expect(md).toContain('**archived to:** done/0013-done-debrief');
  });

  it('includes the two agent-fill placeholder sections', () => {
    const md = renderDebrief(base);
    expect(md).toContain('## Recap');
    expect(md).toContain('## New coverage added by this work');
  });

  it('marks a failing guardrail as FAIL', () => {
    const failing: GuardrailRun = {
      ok: false,
      blocked: false,
      results: [{ name: 'unit', command: 'npm test', ok: false, skipped: false, output: '1 failed', durationMs: 42 }],
    };
    const md = renderDebrief({ ...base, guardrails: failing });
    expect(md).toContain('### unit — FAIL (42ms)');
  });

  it('states guardrails were skipped when the run is null', () => {
    const md = renderDebrief({ ...base, guardrails: null });
    expect(md).toContain('Guardrails were **skipped**');
    expect(md).not.toContain('### unit');
  });
});
