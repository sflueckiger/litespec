## How
<!-- architecture & implementation design. Name EXACT targets:
     files, symbols, functions to add/change. Bound the code surface. -->

The `done` transition writes the deterministic audit facts into
`done/<id>/debrief.md`; `/ls:done` then fills the two judgement sections. Split
along the existing seam: mechanics in the CLI, judgement in the prompt.

### 1. Capture per-guardrail detail — `src/core/guardrails.ts`
Extend `GuardrailResult` with `output: string` (captured stdout+stderr, trimmed to
a tail — last ~25 lines) and `durationMs: number`. Change `runOne` to run with
captured output instead of `stdio: 'inherit'`: use
`spawnSync(command, { cwd: root.projectDir, shell: true, encoding: 'utf8' })`, wrap
in `Date.now()` timing, then **echo** the captured `res.stdout`/`res.stderr` to our
own `process.stdout`/`stderr` so humans still see the run. Store the tail on
`output`. `skipped`/disabled results keep `output: ''`, `durationMs: 0`. Return
type unchanged otherwise; `runGuardrails` already returns `results` — no signature
change to it.

### 2. Render the debrief — new `src/core/debrief.ts` (pure)
Add `renderDebrief(input: DebriefInput): string` (role-named core module, mirrors
`scopefile`/`templates`; pure so it's unit-testable). `DebriefInput` =
`{ id; fm: WorkFrontmatter; finalisedAt: string; guardrails: GuardrailRun | null;
specPath: string; archivePath: string }` (`guardrails: null` when
`--skip-guardrails`). It returns markdown with:
- `# Debrief — <id>` + one-line title.
- **Finalised:** `<finalisedAt>` (ISO 8601).
- **Work:** id, title, type, apps (from `fm`).
- **Guardrails** — a section listing each `GuardrailResult`: name, `command`,
  PASS/FAIL/SKIPPED, `durationMs`, and the `output` tail in a fenced block; or
  "skipped (--skip-guardrails)" when `guardrails === null`.
- **Transition** — promoted `specPath`, archived `archivePath`.
- Two **agent-fill placeholder** sections (HTML-comment prompts, same style as
  `SPEC_BODY`): `## Recap` and `## New coverage added by this work`.

### 3. Write it in the transition — `src/commands/done.ts`
Keep the `run` from `runGuardrails` (today it's discarded after the `blocked`
check) into an outer `let run: GuardrailRun | null = null`. After the archive
`renameSync` (so the dir exists at `target`) and the reindex, compute
`finalisedAt = new Date().toISOString()` and
`fs.writeFileSync(path.join(target, 'debrief.md'), renderDebrief({ id, fm,
finalisedAt, guardrails: run, specPath: specFile, archivePath: target }))`. Add
`debrief: rel(root, path.join(target, 'debrief.md'))` to the `emit` data, and to
the human string add a line `  debrief -> <path>` and change the trailing hint to
"Fill in the Summary in the spec, and the Recap + new-coverage in the debrief."

### 4. Fill the judgement sections — `prompts/ls-done.md`
- Step 2: note that the transition now also writes `done/<id>/debrief.md` (the
  audit record).
- New step (after the spec Summary step): **Fill the debrief.** Open the generated
  `done/<id>/debrief.md` and fill `## Recap` (the judgement prose — what actually
  shipped) and `## New coverage added by this work` (the specific new tests /
  guardrail cases this work added, from the todo's coverage tasks + what `:go`
  wrote). Add a one-line caveat to the existing `## Note` that this debrief is the
  one `done/` file the finalisation flow itself writes and fills — reading/writing
  it here is part of `:done`, not the "never read `done/` without asking" rule.

### 5. Tests — `test/core/debrief.test.ts`
Unit-test `renderDebrief` (pure) against a synthetic `DebriefInput`: assert the
heading, an ISO timestamp line, identity fields, a row per guardrail (a passing
`unit`, a `skipped` one), the fenced output tail, the transition paths, and that
both agent-fill placeholder sections are present. Add a `guardrails: null` case
asserting the "skipped" wording. (Covers the meaty logic; `done.ts` file-write is
thin orchestration over this pure function.)

## How not
<!-- rejected approaches, so they aren't re-litigated -->

- **Don't put render logic in `templates.ts`.** It has dynamic content (timestamp,
  per-guardrail rows) — a pure `core/debrief.ts` function is testable and matches
  the role-named-core convention; `templates.ts` stays skeleton-strings only.
- **Don't make the CLI write the prose/new-coverage.** Those are judgement — the
  CLI can't know "what shipped" or "which tests are new"; they're agent-fill
  placeholders, filled by `/ls:done` (mechanics in CLI, judgement in prompt).
- **Don't keep `stdio: 'inherit'`.** It discards output, so there'd be no
  per-guardrail detail to record; capture + echo instead. Store only a tail, not
  full output, to keep the file bounded.
- **No new top-level command / no `--debrief` flag.** It's an unconditional part of
  `done`; the user asked for it to land automatically.
- **Don't reformat or move the existing brief/impact/todo archival**, the spec
  contents, or `runGuardrails`' signature — out of scope.

## Files to touch
<!-- the small, explicit list a dumb implementer can work through -->

- `src/core/guardrails.ts` — add `output` + `durationMs` to `GuardrailResult`;
  `runOne` captures + echoes + times.
- `src/core/debrief.ts` — **new**; `DebriefInput` type + pure `renderDebrief()`.
- `src/commands/done.ts` — retain the guardrail `run`; after archive+reindex write
  `debrief.md` via `renderDebrief`; add `debrief` to `emit`.
- `prompts/ls-done.md` — note the debrief is written; add the "fill the debrief"
  step; caveat the `done/`-never-read note.
- `test/core/debrief.test.ts` — **new**; unit tests for `renderDebrief`.

## Conventions followed

- **cli/structure** — logic + types live in `core/` (`debrief.ts`, pure);
  `commands/done.ts` stays thin orchestration calling `core/*`; role-named core
  module (`debrief`) matches `scopefile`/`templates`/`guardrails`.
- **cli/patterns** — dual output preserved: `debrief` added to the same
  `emit(ctx, human, data)` call site (JSON + human from one place); paths via
  `rel(root, …)`, no hard-coded paths; zod `WorkFrontmatter` reused for identity.
- **Judgement in prompts, mechanics in the CLI** (cli + prompts + architecture) —
  deterministic facts written by the CLI; Recap + new-coverage are agent-fill,
  filled by `/ls:done`.
- **prompts/style** — terse imperative new step mirroring the existing Summary
  step; states *why* only where needed (the `done/`-read caveat).
- **Testing** (testing.md) — this work touches `src/` (not exempt): ships vitest
  coverage for the new pure logic (`test/core/debrief.test.ts`), per the guardrail
  contract and the "where applicable" rule now written into `ls-check` #4.
