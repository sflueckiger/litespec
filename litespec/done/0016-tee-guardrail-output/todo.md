## Agent tasks
- [x] `src/core/guardrails.ts`: swap the `spawnSync` import for `spawn` from
      `node:child_process`.
- [x] `src/core/guardrails.ts`: rewrite `runOne` as
      `async (name, command, root): Promise<GuardrailResult>` — keep the empty-command
      skip return; otherwise `spawn(command, { cwd: root.projectDir, shell: true })`
      wrapped in a Promise that accumulates a `buf` string while live-writing each
      chunk to `process.stdout`/`process.stderr`, resolves on `close` with
      `{ ok: code === 0, output: tail(buf), durationMs }`, and resolves a failed
      result on `error`.
- [x] `src/core/guardrails.ts`: make `runGuardrails` `async`, `await` each `runOne`
      sequentially (unit → api → e2e); return shape unchanged.
- [x] `src/commands/done.ts`: make the `done` `.action` callback `async` and change
      to `run = await runGuardrails(root)`.
- [x] `src/commands/guardrails.ts`: make the `guardrails` `.action` callback `async`
      and `const run = await runGuardrails(root)`.
- [x] Add `test/core/guardrails.test.ts` (vitest, temp root + `litespec.yaml` with a
      portable `node -e` command): assert (1) passing command → `ok` + `output`
      contains its text; (2) that same text was streamed to a captured
      `process.stdout.write` (tee); (3) non-zero exit → `ok:false` and `blocked`
      honours `block_on_fail`; (4) empty command → `{ skipped:true, output:'' }`.
- [x] Run `litespec guardrails` (`npm test`) and confirm the suite passes and output
      now streams progressively.

## Human tasks
- [ ] _none — behaviour is asserted by the vitest suite; no manual verification
      required. (Optional: eyeball that a long guardrail streams live.)_
