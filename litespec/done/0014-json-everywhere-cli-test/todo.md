## Agent tasks
- [x] Create `test/cli/json-output.test.ts` with vitest imports (`describe`, `it`,
      `expect`, `beforeEach`, `afterEach`) plus `fs`/`os`/`path`, importing
      `buildProgram` and `runCli` from `../../src/cli/index.js`.
- [x] Add the temp-root harness: `beforeEach` creates `fs.mkdtempSync` dir + a
      `litespec/litespec.yaml` marker, saves `process.cwd()`/`process.argv`, then
      `process.chdir(tmp)`; `afterEach` restores cwd, `process.argv`, and
      `process.stdout.write`, and `fs.rmSync`s the temp dir.
- [x] Add a `runJson(...args)` helper that sets
      `process.argv = ['node','litespec',...args]`, stubs `process.stdout.write` to
      capture output, `await runCli(process.argv)`, and returns the captured string.
- [x] Introspection test: walk `buildProgram().commands` recursively (covering
      nested subcommands like `note`→`list`) and assert every command — and the root
      program — exposes an option with `.long === '--json'`.
- [x] Behaviour test: seed notes via `runJson('note','add', ...)`, then
      `runJson('note','list','--json')` and assert the output `JSON.parse`s to an
      array containing the seeded notes.
- [x] Dual-output test: `runJson('note','list')` (no `--json`) and assert the
      output is human text that does NOT `JSON.parse` as an array/object.
- [x] Run `npm test` and confirm the new file passes with the rest of the suite.

## Human tasks
- [ ] _none — test-only change, no manual verification required._
