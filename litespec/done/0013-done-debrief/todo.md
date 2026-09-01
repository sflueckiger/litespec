## Agent tasks
- [ ] `src/core/guardrails.ts`: add `output: string` + `durationMs: number` to `GuardrailResult`; change `runOne` to capture output (`spawnSync(..., { encoding: 'utf8' })`), time it with `Date.now()`, echo captured stdout/stderr to `process.stdout`/`stderr`, and store a ~25-line tail on `output` (skipped/disabled → `output: ''`, `durationMs: 0`).
- [ ] `src/core/debrief.ts` (new): define `DebriefInput` (`id`, `fm: WorkFrontmatter`, `finalisedAt`, `guardrails: GuardrailRun | null`, `specPath`, `archivePath`) and pure `renderDebrief(input): string` producing the heading, finalised timestamp, identity, per-guardrail breakdown (or "skipped" when `null`), transition record, and the `## Recap` + `## New coverage added by this work` agent-fill placeholders.
- [ ] `src/commands/done.ts`: retain the `runGuardrails` result in a `let run: GuardrailRun | null = null`; after archive `renameSync` + reindex, write `path.join(target, 'debrief.md')` via `renderDebrief({ id, fm, finalisedAt: new Date().toISOString(), guardrails: run, specPath: specFile, archivePath: target })`; add `debrief` to the `emit` data + human output and update the trailing hint.
- [ ] `prompts/ls-done.md`: note in step 2 that the transition also writes `done/<id>/debrief.md`; add a step to fill the debrief's `## Recap` (prose) + `## New coverage added by this work` (the new tests/guardrail cases this work added); add the caveat to `## Note` that this debrief is written+filled by `:done` itself.
- [ ] `test/core/debrief.test.ts` (new): unit-test `renderDebrief` — assert heading, ISO timestamp line, identity fields, a passing `unit` row + a `skipped` row with the output tail, transition paths, both placeholder sections present, and the `guardrails: null` "skipped" wording.
- [ ] Build + self-check: `npm run build` clean; ESM `.js` import extensions; `core/debrief.ts` stays pure; `done.ts` remains thin orchestration; dual-output `emit` call site preserved.

## Human tasks
- [ ] Verify by finalising a real work (or this one): confirm `done/<id>/debrief.md` exists with a correct timestamp, a per-guardrail breakdown (not just an aggregate count), and that `/ls:done` filled the Recap + new-coverage sections.

<!-- Coverage: NOT exempt — this work touches src/ (cli). Unit guardrail satisfied
     by test/core/debrief.test.ts covering renderDebrief (vitest, per doc/testing.md
     and ls-check #4). The prompt (ls-done.md) portion is prompt-only and rides on
     the same work; the src/ change carries the coverage. -->
