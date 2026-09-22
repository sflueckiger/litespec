## Agent tasks

- [ ] `src/core/wave-engine.ts` — new file:
      - Export `WaveResult` interface `{ succeeded: string[], failed: string[], branches: Record<string, string> }`
      - Export `runWave(workIds: string[], agentId: string, repoRoot: string): Promise<WaveResult>`
      - Single-child fast-path: if `workIds.length === 1`, run `litespec run-headless` inline in `repoRoot`, no worktree, `branches[id] = ''`
      - Multi-child: for each id — `os.mkdtempSync` for tmp dir, `git worktree add <tmpDir> -b litespec-worker/<id>`
      - `spawn` all workers concurrently (`litespec run-headless <agentId> "Run /ls:go on work <id>"`), cwd = worktree dir
      - Line-prefix each worker's stdout/stderr with `[<id>] ` via readline
      - `Promise.all` over close-event promises
      - `finally` block: `git worktree remove --force <tmpDir>` for each worktree dir
      - Return `WaveResult`
- [ ] `src/commands/wave-run.ts` — new file: `registerWaveRunCommand(program)`:
      `litespec wave-run --works <ids> --agent <agentId>` → calls `runWave`,
      emits `{ succeeded, failed, branches }` via `emit(ctx, ...)`
- [ ] `src/cli/index.ts` — import and register `registerWaveRunCommand`
- [ ] `test/core/wave-engine.test.ts` — new file, vitest (mock `spawn`/`spawnSync`):
      - single-child fast-path → no worktree created, `branches[id] = ''`
      - multi-child → branch names are `litespec-worker/<id>`, cleanup runs in finally
      - failed worker (exit code 1) → id in `failed`, not `succeeded`
      - output lines prefixed with `[<id>] `
- [ ] Run `npm test` — all pass

## Human tasks

- [ ] Verify on a real repo: `litespec wave-run --works <id1>,<id2> --agent claude`
      creates two worktrees, streams prefixed output, removes dirs after

## Test coverage note
`guardrails.unit` is on; apps: cli. Tests added in `test/core/wave-engine.test.ts`
(mock spawn to avoid needing git/agent binaries). 4 test cases covering the key
behaviours: fast-path, multi-child, failure, output prefix.
