---
id: 0028-cli-build-freshness
title: Keep the on-PATH CLI fresh (no stale dist/)
type: change
status: done
apps:
  - cli
desc: >-
  Make src CLI changes take effect without a manual, easily-forgotten `npm run
  build`, so the on-PATH `litespec` can't silently run stale dist/.
---
## Summary
Killed the stale-`dist/` footgun. `bin/litespec.js` now detects a dev checkout
(`src/cli/index.ts` + `node_modules/.bin/tsx` present) and runs the CLI straight
from source via `tsx` (spawn, stdio inherited, exit forwarded); a published install
(dist only, no `src`/`tsx`) still imports `dist/cli/index.js`. To make the source
entry actually execute, `src/cli/index.ts` gained a self-run guard
(`import.meta.url === pathToFileURL(process.argv[1]).href`) — which also fixes the
previously no-op `npm run dev`. Added `prepublishOnly: npm run build` so a published
package can't ship stale dist either. `architecture.md` updated. Covered by
`test/bin/launcher.test.ts` (spawns the real bin).

## Notes
- **Guardrails were never the stale path** — vitest imports `src/` directly, so
  tests always ran fresh; only the on-PATH binary lagged. That's why the fix is in
  `bin`, not the test command.
- **The self-run guard is entry-point-gated**, so importing `index.ts` (tests, the
  bin's dist branch) has no side effects; it only runs when it's the executed script.
- **`tsx` startup adds ~300ms** per dev CLI invocation (on-the-fly compile) — the
  deliberate trade for always-fresh, vs a full `tsc` per call. Published installs
  pay nothing (dist path).
- Discovered mid-`:go`: the original design assumed `tsx src/cli/index.ts` was
  runnable; it wasn't (no self-run). Sent back to `:designed`, added the guard,
  re-checked — the gate working as intended.
