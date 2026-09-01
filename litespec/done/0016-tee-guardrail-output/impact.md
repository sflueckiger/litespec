## How
<!-- architecture & implementation design. Name EXACT targets:
     files, symbols, functions to add/change. Bound the code surface. -->

Tee guardrail output by moving `runOne` from buffered `spawnSync` to async streaming
`spawn`. A tee (live + captured) is impossible synchronously — `spawnSync` only
exposes its pipes after the child exits, and `stdio:'inherit'` streams but captures
nothing — so `runOne` and `runGuardrails` become `async`. The `tail()` helper,
`GuardrailResult`/`GuardrailRun` shapes, and the debrief are unchanged.

**`src/core/guardrails.ts`:**
- Replace the `spawnSync` import with `spawn` from `node:child_process`.
- **`runOne`** → `async function runOne(name, command, root): Promise<GuardrailResult>`.
  The empty-command early return is unchanged (still returns a skipped result).
  Otherwise wrap `spawn(command, { cwd: root.projectDir, shell: true })` in a
  `Promise<GuardrailResult>`:
  - Accumulate into a local `buf` string AND stream live: on `child.stdout` `data`,
    `buf += chunk` and `process.stdout.write(chunk)`; on `child.stderr` `data`,
    `buf += chunk` and `process.stderr.write(chunk)` (decode with `.toString()`).
  - On `close` `(code)`: resolve `{ name, command, ok: code === 0, skipped: false,
    output: tail(buf), durationMs: Date.now() - started }`.
  - On `error` `(err)`: append the message to `buf`/stderr and resolve a failed
    result (`ok: false`) so a missing binary is recorded, not thrown.
- **`runGuardrails`** → `async function runGuardrails(root): Promise<GuardrailRun>`;
  `await` each `runOne` in turn (sequential, preserving current order and keeping the
  unit/api/e2e streams from interleaving). Return shape unchanged.

**`src/commands/done.ts`** (caller 1): make the `.action(...)` callback `async` and
change `run = runGuardrails(root)` to `run = await runGuardrails(root)`. Everything
else (block-on-fail, promote, archive, debrief write) stays.

**`src/commands/guardrails.ts`** (caller 2): make the `.action(...)` callback `async`
and `const run = await runGuardrails(root)`. Summary/emit/exitCode logic unchanged.

Both are invoked through `runCli` → `parseAsync`, which already awaits async actions,
so no entrypoint change. Confirmed by grep these are the only two callers; no test
calls `runGuardrails` directly.

**Tests — `test/core/guardrails.test.ts` (new):** temp root + a `litespec.yaml`
whose `commands.unit` is a portable inline `node -e` script (node is guaranteed
present). Assert, capturing `process.stdout.write`/`process.stderr.write`:
1. **captured tail** — a passing command's `result.output` contains its emitted text
   and `result.ok === true`;
2. **streamed live** — the captured stdout stream received that same text (tee: the
   content is both echoed and captured);
3. **failure** — a command exiting non-zero yields `ok === false` and `run.blocked`
   reflects `block_on_fail`;
4. **skip** — an empty command string yields `{ skipped: true, output: '' }`.

### Conventions followed
- **cli/conventions.md → Structure**: mechanics stay in `core/` (`guardrails.ts`);
  the command files remain thin wrappers that just `await` and orchestrate.
- **cli/conventions.md → Language & style**: ESM NodeNext, `node:child_process`
  import, explicit `.js` extensions unchanged.
- **architecture.md → Persistence / Testing**: `GuardrailResult`/`GuardrailRun` and
  the debrief tail are untouched, so `core/debrief.ts` and the `done` audit record
  are unaffected. New `core/*` logic gets a vitest suite against a temp dir
  (testing.md priority: "the priority: pure logic … `guardrails`").
- **testing.md → Coverage expectations**: `guardrails.unit` on → this CLI/core work
  ships vitest coverage (the new `test/core/guardrails.test.ts`).

## How not
<!-- rejected approaches, so they aren't re-litigated -->

- **Don't keep `spawnSync`.** It buffers; its stdio pipes aren't readable until the
  child exits, so it fundamentally cannot stream live. `stdio:'inherit'` streams but
  returns no captured output — that's exactly the trade-off #5 wants gone.
- **Don't shell out to a `tee` binary** (`… 2>&1 | tee`) — non-portable, and it
  wouldn't give the tail back in-process cleanly.
- **Don't run the guardrails in parallel** (`Promise.all`) — it would interleave
  unit/api/e2e output into an unreadable stream and reorder results. Keep sequential
  `await`s.
- **Don't change `tail()`, the result/run shapes, or the debrief format** — this is a
  transport change only. (Combined output is now interleaved in true arrival order
  rather than all-stdout-then-all-stderr; this is strictly more faithful and the tail
  contract — "captured stdout+stderr" — still holds.)
- **Don't touch `runCli`/`parseAsync`** — it already awaits async command actions.

## Files to touch
<!-- the small, explicit list a dumb implementer can work through -->

- **EDIT** `src/core/guardrails.ts` — `runOne`/`runGuardrails` → async streaming
  `spawn` tee (import `spawn` instead of `spawnSync`).
- **EDIT** `src/commands/done.ts` — action `async` + `await runGuardrails(root)`.
- **EDIT** `src/commands/guardrails.ts` — action `async` + `await runGuardrails(root)`.
- **ADD** `test/core/guardrails.test.ts` — the four cases above.
