## How

### Core — `src/core/wave-engine.ts` (new file)

**Types:**
```typescript
export interface WaveResult {
  succeeded: string[];   // child work ids that exited 0
  failed: string[];      // child work ids that exited non-0
  branches: Record<string, string>; // workId → git branch name created
}
```

**Function: `runWave(workIds: string[], agentId: string, repoRoot: string): Promise<WaveResult>`**

For each id in `workIds`:
1. Branch name: `litespec-worker/<id>` (e.g. `litespec-worker/0033-worktree-parallel-engine`)
2. Temp dir: `os.mkdtempSync(path.join(os.tmpdir(), 'litespec-wt-'))` — one per worker
3. `spawnSync('git', ['worktree', 'add', tmpDir, '-b', branchName], { cwd: repoRoot })`

Then for all workers concurrently:
- Spawn `litespec run-headless <agentId> <prompt>` in each worktree dir as a child
  process (`spawn`, not `spawnSync`) with cwd set to the worktree dir.
- Prefix each line of stdout/stderr with `[<id>] ` before writing to the parent's
  stdout (stream line-by-line via readline).
- Await all child process exits (via `Promise.all` over close-event promises).

After all workers complete:
4. For each worktree dir: `spawnSync('git', ['worktree', 'remove', '--force', tmpDir], { cwd: repoRoot })`
5. Return `WaveResult` (branches remain; worktree dirs removed).

**Single-child fast-path:** if `workIds.length === 1` — skip worktree setup, run
`litespec run-headless` inline in `repoRoot` directly (no branch, no tmp dir),
set `branches[id] = ''` (empty = no worktree branch).

**Prompt arg:** The prompt passed to `run-headless` is a fixed instruction:
`"Run /ls:go on work <id>"`. The prompt is the same for all workers; the work id
embedded in the prompt is what differentiates them.

### Command — `src/commands/wave-run.ts` (new file)
`litespec wave-run <workIds...> --agent <agentId>` — parses the work ids (space-
separated, or `--works <comma-separated>`), calls `runWave`, emits
`{ succeeded, failed, branches }` via `emit(ctx, ...)`.

Registers as `registerWaveRunCommand(program)`.

### CLI — `src/cli/index.ts`
Import and register `registerWaveRunCommand`.

## How not

- **Don't use `spawnSync` for the concurrent workers** — `spawnSync` blocks; we
  need async child processes to run concurrently. Use `spawn` + `Promise.all`.
- **Don't leave orphan worktrees on error** — the cleanup step runs in a
  `finally` block so worker crashes don't leave dangling worktrees.
- **Don't delete the branches** — they're needed for the coordinator (0034) to
  merge. The worktree dirs are removed (no longer needed); the branches persist.
- **Don't make `repoRoot` optional** — always require it explicitly so the engine
  works in test environments with temp dirs.

## Conventions followed

- **Pure function in `core/`** (cli conventions) — `runWave` holds the logic;
  `registerWaveRunCommand` is the thin CLI wrapper.
- **`registerXCommand(program)` per command** (cli conventions) — `registerWaveRunCommand`.
- **Dual output** (cli conventions) — `wave-run` uses `emit(ctx, ...)` for the
  result; worker stdout is streamed raw with `[<id>]` prefix, not through `emit`.
- **Root resolution via `paths.ts`** (cli conventions) — `requireRoot()` supplies
  `repoRoot` to `runWave` in the command handler.

## Files to touch

1. `src/core/wave-engine.ts` — new file: `WaveResult` type + `runWave` function
2. `src/commands/wave-run.ts` — new file: `registerWaveRunCommand`
3. `src/cli/index.ts` — register `registerWaveRunCommand`
4. `test/core/wave-engine.test.ts` — new file: vitest — mock `spawnSync`/`spawn`
   to avoid needing real git + real agents; assert branch names, prefix format,
   single-child fast-path, cleanup on failure
