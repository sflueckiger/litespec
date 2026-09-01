## How
New rendering model — four buckets in the scopefile:
1. **Implemented** — standalone specs (no `package`).
2. **In flight** — standalone wip works (no `package`).
3. **Packages** — every package rendered once, self-describing: a
   `📦 <title> (<id>) — n/m done` header + all children (done + in-flight) with a
   per-child marker (`✓` done, `· <status>` in-flight) and link, ordered by `order`.
4. **Archived** — the existing high-level count.

**`src/core/discover.ts`** — add package-manifest discovery across layers (a
package's `package.md` lives in `wip/` while in flight, `done/` once archived):
- `export interface PackageManifest { fm: PackageFrontmatter; location: string; layer: 'wip'|'done'; }`
- `export function listPackageManifests(root): PackageManifest[]` — scan `wip/` and
  `done/` for `<dir>/package.md`, parse `PackageFrontmatter`.
- Leave `discover()` and its shape unchanged (new/status/done depend on it).

**`src/core/scopefile.ts`** — build the grouped view and rewrite the renderer:
- `interface PackageGroup { fm: PackageFrontmatter; children: WorkEntry[]; done: number; total: number; }`
- `buildPackageGroups(root, d)`: keyed by package id. Seed from `listPackageManifests`
  (wip + done) and from `d.packages` (for wip children); attach children =
  wip children (`d.packages[].children`) ∪ `d.specs` filtered by `fm.package`; if a
  spec names a package with no manifest, synthesize `{id, title:id, desc:''}`
  (defensive). Sort children by `order ?? 0`; `done` = children with `layer==='scope'`.
- `renderScopefile`: standalone specs = `d.specs` without `package`; standalone wip
  = `d.wip`; then a `## Packages` section from the groups; keep `## Archived` count.
- Child link/marker reuse existing `linkTo`; add a marker helper.

## How not
- Do NOT change `discover()`'s return shape or `Discovery` — add a sibling helper
  instead, so `new`/`status`/`done`/`index` keep working untouched.
- Do NOT renumber ids or give packages a new id scheme (out of scope; rendering only).
- Do NOT read work bodies — grouping uses frontmatter only (keeps it cheap).
- Do NOT promote packages to `scope/` specs — they remain manifest-only.

## Files to touch
- `src/core/discover.ts` — add `PackageManifest` + `listPackageManifests`.
- `src/core/scopefile.ts` — `PackageGroup`, `buildPackageGroups`, rewrite `renderScopefile`.
- `test/core/scopefile.test.ts` — NEW.

## Conventions followed
- cli/Structure: logic stays in `core/`; no command changes. cli/Patterns: no new
  deps, frontmatter-only, reuse `linkTo`. cli/Testing: vitest in `test/**`,
  temp-dir root building a package + a done child + an in-flight child, asserting
  the container + `n/m` + no orphaned child (per doc/testing.md). architecture:
  scopefile stays GENERATED from frontmatter (source of truth unchanged).
