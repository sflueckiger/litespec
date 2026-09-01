## How
Root cause: in `src/commands/done.ts` step 4 (lines ~53-64), the package is archived
with `fs.renameSync(wipParent, pkgTarget)`. But `pkgTarget` = `done/<pkg>/` was
already created in step 3 (`fs.mkdirSync(path.dirname(target), …)` when the child was
archived to `done/<pkg>/<child>`), so the target dir always exists and is non-empty →
`ENOTEMPTY`. A dir rename can't merge into an existing dir.

Fix by **merge-move**, and extract it into `core/` so it's unit-testable (cli
convention: logic in `core/`, thin command wrapper).

1. **`src/core/archive.ts` (NEW)** — export
   `archivePackageIfEmptied(root: Root, childLocation: string): string | null`.
   - `wipParent = path.dirname(childLocation)`.
   - Return `null` if `wipParent === root.wip` (child isn't inside a package), or if
     `path.join(wipParent, 'package.md')` doesn't exist.
   - Return `null` if any entry in `wipParent` is still a directory (children remain).
   - Otherwise merge-move: `pkgTarget = path.join(root.done, path.relative(root.wip,
     wipParent))`; `fs.mkdirSync(pkgTarget, { recursive: true })`; for each remaining
     entry (files, e.g. `package.md`) `fs.renameSync(join(wipParent,name),
     join(pkgTarget,name))`; then `fs.rmdirSync(wipParent)`. Return `pkgTarget`.
   - Preserves already-archived children under the existing `done/<pkg>/`.

2. **`src/commands/done.ts`** — replace the inline step-4 block (the
   `wipParent`/`remainingChildren`/`renameSync` logic) with a single call
   `archivePackageIfEmptied(root, entry.location);` and add the import
   `import { archivePackageIfEmptied } from '../core/archive.js';`. Step 3 (child
   archival) and everything else stay unchanged.

3. **`test/core/archive.test.ts` (NEW)** — vitest, temp-dir pattern (`mkdtempSync` +
   `rootFor(tmp)`, mirroring `test/core/notes.test.ts`). Cases:
   - **Regression (the bug):** set up `done/<pkg>/<child1>/` (already archived) +
     `wip/<pkg>/package.md` (children already moved out); call
     `archivePackageIfEmptied(root, path.join(root.wip,'<pkg>','<child2>'))`. Assert:
     `done/<pkg>/package.md` exists, `done/<pkg>/<child1>` still exists, `wip/<pkg>`
     is gone, return === the pkg target path.
   - **Non-package child:** `childLocation` directly under `wip/` → returns `null`,
     nothing moved.
   - **Children remain:** `wip/<pkg>/` still has a child dir → returns `null`,
     `wip/<pkg>` untouched.

## How not
- Do NOT keep `fs.renameSync(wipParent, pkgTarget)` — it can't merge into the
  already-existing `done/<pkg>/`; that's the ENOTEMPTY bug.
- Do NOT touch step 3 / single (non-package) work archival — only the package step
  is wrong.
- Do NOT leave the logic inline in the command action — `core/*` holds mechanics so
  it can be unit-tested (cli/Structure); the command stays a thin wrapper.
- Do NOT delete or overwrite existing archived children — merge into the dir.
- Do NOT hard-code paths — derive via `root.*` + `path` (paths convention).

## Files to touch
- `src/core/archive.ts` — NEW (`archivePackageIfEmptied`).
- `src/commands/done.ts` — replace step-4 block with a call to the helper (+ import).
- `test/core/archive.test.ts` — NEW (regression + two negative cases).

## Conventions followed
- cli/Structure + Naming: mechanics in `core/archive.ts` (module named by role),
  `commands/done.ts` stays a thin orchestrator.
- cli/Patterns: paths via `root.*` (no hard-coded paths), explicit `.js` ESM import,
  no shelling out for file ops.
- cli/Testing + doc/testing.md: `vitest` unit test in `test/core/` against a temp
  dir (`rootFor`), mirroring `notes.test.ts`; satisfies the `unit` guardrail with a
  regression test for the exact bug.
