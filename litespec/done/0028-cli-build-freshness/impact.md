## How
The footgun is only the on-PATH `litespec` binary: `bin/litespec.js` imports
`../dist/cli/index.js`, so a `src/` edit is invisible until `npm run build`. (The
vitest suites import from `src/` directly, so guardrails are already fresh — that's
why "build before guardrails" is NOT the fix.) Three targeted changes:

**0. `src/cli/index.ts` — make the source entry self-run.**
Today `index.ts` only *exports* `buildProgram`/`runCli`; running `tsx src/cli/index.ts`
loads the module but never invokes the CLI (which is also why `npm run dev` currently
prints nothing). Add a self-run guard at the end so it executes `runCli` **only when
it is the entry point** (not when imported by tests or by the bin's dist path):
```ts
import { pathToFileURL } from 'node:url';
// ...existing exports...
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  runCli(process.argv).catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
```
This makes both the launcher's source path and `npm run dev` actually run the CLI.
Tests that `import` `buildProgram`/`runCli` are unaffected (guard doesn't fire on
import); the bin's dist branch calls `runCli` explicitly, and the guard won't
double-fire there (entry is the bin, not `dist/cli/index.js`).

**1. `bin/litespec.js` — prefer source in a dev checkout** (relies on step 0 so the
spawned `tsx src/cli/index.ts` actually runs).
Detect a dev checkout by the presence of the TS entry + the `tsx` binary; if both
exist, run the CLI straight from source (always fresh, no build); otherwise fall
back to the compiled `dist/` (published packages ship `dist` only — no `src/`, no
`tsx` — via the `files` allowlist, so they take this path).
```js
#!/usr/bin/env node
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcEntry = path.join(root, 'src', 'cli', 'index.ts');
const tsxBin = path.join(root, 'node_modules', '.bin', 'tsx');

if (existsSync(srcEntry) && existsSync(tsxBin)) {
  // Dev checkout: run from source so edits are always live (no stale dist/).
  const { spawnSync } = await import('node:child_process');
  const res = spawnSync(tsxBin, [srcEntry, ...process.argv.slice(2)], { stdio: 'inherit' });
  process.exit(res.status ?? 1);
} else {
  // Published package: run the compiled CLI.
  const { runCli } = await import('../dist/cli/index.js');
  runCli(process.argv).catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
```
- `stdio: 'inherit'` passes through I/O; the child's exit status is forwarded so
  error/exit-code behaviour matches today.
- The dist branch is byte-for-byte today's launcher (same error handling).

**2. `package.json` — never publish stale dist.**
Add `"prepublishOnly": "npm run build"` so `npm publish` always compiles first
(dist is gitignored, so this guards the publish path the way the bin change guards
the dev path).

**Tests — `test/bin/launcher.test.ts` (new):**
- `spawnSync(process.execPath, ['bin/litespec.js', '--help'], { cwd: <repoRoot> })`
  exits 0 and stdout contains `litespec`. In this dev checkout (`src/` + `tsx`
  present) that exercises the **source** branch, proving the CLI runs without a
  prebuilt `dist/` — i.e. the freshness guarantee. Resolve repoRoot from the test
  file via `import.meta.url` (`../../`).

## How not
- **Don't fold a build into the guardrail run.** Guardrails already run against
  `src/` (tests import `../../src/...`), so rebuilding before `npm test` fixes
  nothing and just slows the loop. Rejected.
- **Don't rebuild `dist/` on every CLI invocation.** A full `tsc` per command is
  heavy; running via `tsx` (on-the-fly, esbuild) is the cheap/incremental path the
  brief asked for.
- **Don't make the published bin depend on `tsx`/`src`.** `tsx` is a devDependency
  and `src/` isn't in `files`; the dist branch keeps published installs working with
  zero new runtime deps.
- **Don't use `node --import tsx`.** `--import` needs Node ≥20.6, but `engines` is
  `>=20`; spawning the `.bin/tsx` shim works across the supported range.
- **Don't add a `prepare` build hook.** `prepare` runs on every `npm install`
  (including consumers installing from git) and would fire in dev too; `prepublishOnly`
  targets exactly the publish path.
- **Don't add a separate `src/cli/main.ts` runnable entry.** A self-run guard in
  `index.ts` is smaller, keeps one entry, and fixes `npm run dev` in the same stroke;
  a new file would duplicate the run logic and force `dev`/launcher path changes.
- **Guard on entry-point identity, not `NODE_ENV`/flags.** `import.meta.url ===
  pathToFileURL(argv[1])` is the standard, dependency-free way to run-only-as-entry
  and keeps imports (tests, bin dist path) side-effect free.

## Conventions followed
- **cli/Structure** — `bin/litespec.js` stays a thin launcher; it only chooses an
  entry + forwards argv/exit, no business logic. The compiled path keeps importing
  `dist/cli/index.js`.
- **cli/Language & style** — ESM, `node:` builtins, small and direct.
- **cli/Testing + testing.md** — adds a `vitest` test (run by the `unit` guardrail)
  that spawns the real bin; the launcher's decision isn't cleanly unit-testable in
  isolation (bin can't import compiled code to decide whether compiled code exists),
  so an integration spawn is the honest coverage. Not coverage-exempt.
- **architecture.md — Service layout** — the `bin/litespec.js` line ("thin launcher
  that imports dist/cli/index.js") is updated in this work's `:done` to note the
  dev-source / published-dist split.

## Files to touch
- `src/cli/index.ts` — **modify**. Add the entry-point self-run guard (calls
  `runCli` only when it's the executed script); import `pathToFileURL` from
  `node:url`.
- `bin/litespec.js` — **modify**. Dev-source vs published-dist launcher (above).
- `package.json` — **modify**. Add `"prepublishOnly": "npm run build"` to `scripts`.
- `test/bin/launcher.test.ts` — **new**. Spawn `bin/litespec.js --help`; assert exit
  0 + usage output (runs via source in this checkout → no build needed).
