## Agent tasks
- [x] `src/core/archive.ts` (NEW): export `archivePackageIfEmptied(root: Root, childLocation: string): string | null`. `wipParent = path.dirname(childLocation)`; return `null` if `wipParent === root.wip` or no `package.md` in `wipParent`, or if any entry in `wipParent` is still a directory. Else merge-move: `pkgTarget = path.join(root.done, path.relative(root.wip, wipParent))`; `mkdirSync(pkgTarget, { recursive: true })`; `renameSync` each remaining entry into `pkgTarget`; `rmdirSync(wipParent)`; return `pkgTarget`. Explicit `.js` ESM imports; paths via `root.*` (no hard-coding).
- [x] `src/commands/done.ts`: add `import { archivePackageIfEmptied } from '../core/archive.js';`; replace the inline step-4 block (`wipParent`/`remainingChildren`/`renameSync`) with `archivePackageIfEmptied(root, entry.location);`. Leave step 3 and the rest unchanged.
- [x] `test/core/archive.test.ts` (NEW, vitest, temp-dir via `mkdtempSync` + `rootFor(tmp)`, mirroring `test/core/notes.test.ts`): (a) **regression** — seed `done/<pkg>/<child1>/` + `wip/<pkg>/package.md`, call `archivePackageIfEmptied(root, path.join(root.wip,'<pkg>','<child2>'))`, assert `done/<pkg>/package.md` exists, `done/<pkg>/<child1>` preserved, `wip/<pkg>` removed, return === pkgTarget; (b) non-package child under `wip/` → `null`, no changes; (c) children still present → `null`, `wip/<pkg>` untouched.
- [x] `npm run build` then `npm test` — confirm the new test passes and the suite is green.

## Human tasks
- [ ] Dogfood (optional): after this lands, finalising a package's last child (children done individually) archives cleanly with no ENOTEMPTY. Naturally exercised next time a package completes.

## Test coverage
`guardrails.unit` is on (vitest). Covered by the new `test/core/archive.test.ts`
(agent task above) — a regression test reproducing the exact ENOTEMPTY bug plus two
negative cases — per `doc/testing.md` (core logic unit-tested against a temp dir).
