## How
Rewrite the scopefile renderer to list **all** work in four lifecycle sections —
**Backlog**, **Ready**, **In progress**, **Done** — bucketed by `fm.status`, with 📦
package summary lines placed by how many children are finished. No status rename, no
schema or prompt changes: `implemented` stays a status and simply renders under the
"In progress" section. Supersedes 0008's implemented-only rendering. `cli`-only.

**Status → section mapping (single source of truth = `fm.status`):**
- **Backlog** ← `ideating` | `briefed` | `designed`
- **Ready** ← `checked`
- **In progress** ← `implemented`
- **Done** ← `done`
("finished" = `implemented` | `done`.)

**`src/core/scopefile.ts` — rewrite `renderScopefile(root, d)`.**
- Individual works, gathered once (NOT `allWorks` — it includes `d.done`
  duplicates): `const works = [...d.specs, ...d.wip, ...d.packages.flatMap((p) => p.children)]`.
- Bucket each work into Backlog / Ready / In progress / Done via a
  `sectionFor(status)` helper using the mapping above.
- Line renderer (local helper, reusing `linkTo` + existing style):
  `- **${id}** ${title} — ${desc || '_no description_'}${pkgSuffix}${statusSuffix} ([${label}](${linkTo(root, location)}))`
  where `pkgSuffix = fm.package ? ' — _part of ' + fm.package + '_' : ''`,
  `statusSuffix = fm.status === 'done' ? '' : ' — _' + fm.status + '_'`,
  `label = w.layer === 'scope' ? 'spec' : 'brief'`.
- Package 📦 lines via `buildPackageGroups` (see change below): for each group pick
  a section — `finished === total` → **Done**; `finished >= 1` → **In progress**;
  else all children `checked` → **Ready**; else → **Backlog**. Label `_complete_`
  when `finished === total` else `_partial implementation_`:
  `- 📦 **${id}** ${title} — ${desc || '_no description_'} — _${label}_${pkgLink}`.
- Each section: concat its work-lines + package-lines, sort by id (`localeCompare`),
  join; render `_none_` when the section is empty. Emit sections in order
  **Backlog → Ready → In progress → Done** under `## ` headers, after the banner.
- Update the banner's 2nd line to "> The index of all work by lifecycle
  (Backlog / Ready / In progress / Done); open a full spec only when needed."

**`src/core/scopefile.ts` — adjust `buildPackageGroups` + `PackageGroup`.**
- Replace the `done` count (`children.filter((c) => c.layer === 'scope')`) with a
  `finished` count: `children.filter((c) => c.fm.status === 'implemented' || c.fm.status === 'done').length`.
- Rename the `PackageGroup.done` field to `finished`; keep `total`, `fm`, `children`,
  `location`. (Keep `listPackageManifests` — still used here.)

**`test/core/scopefile.test.ts` — rewrite for the three-section model** (vitest,
temp dir, reuse `spec`/`wipChild`/`packageManifest` helpers). Cases:
- A `briefed` work lands under **Backlog**, a `checked` work under **Ready**, an
  `implemented` work under **In progress**, a `done` spec under **Done** — assert
  each id sits under the right `## ` header, and in-flight work now **appears** (the
  0008 reversal).
- Package with all children finished (`done`/`implemented`) → 📦 `_complete_` under
  **Done**; package with 1 done + 1 briefed child → 📦 `_partial implementation_`
  under **In progress**, and the briefed child also appears under **Backlog** tagged
  `_part of <pkg>_`.
- Empty project → all three headers present, each `_none_`.

## How not
- Do NOT rename the `implemented` status or touch `schemas.ts`/prompts — the section
  is a *display* label; `implemented` stays the post-`:go` status (keeps 0009
  cli-only and avoids a cross-app change).
- Do NOT keep 0008's implemented-only list — re-add in-flight work (the reason for
  0009).
- Do NOT drop the 📦 package summary line — restore it (0007/0008 behaviour) with
  `_partial implementation_`/`_complete_`, placed by finished-count.
- Do NOT put a package in **Done** until every child is finished (`implemented` or
  `done`); before that it sits in **In progress** (≥1 finished) or **Backlog** (none).
- Do NOT include `d.done` (archived working copies) — they duplicate `d.specs` ids.
- Do NOT hard-code section membership — derive from `fm.status` / finished-count so
  the index can't drift from frontmatter (architecture/Persistence).

## Files to touch
- `src/core/scopefile.ts` — rewrite `renderScopefile`; change `buildPackageGroups`
  (`done` → `finished` count) + `PackageGroup` field rename.
- `test/core/scopefile.test.ts` — rewrite for Backlog / In progress / Done + package
  placement.

## Conventions followed
- cli/Structure: pure render logic stays in `core/scopefile.ts`; `writeScopefile`
  (I/O boundary) unchanged.
- cli/Patterns: links via existing `linkTo`/`root` (no hard-coded paths); `fm.status`
  (zod-typed `WorkStatus`) is the single source of truth for bucketing.
- cli/Testing + doc/testing.md: `vitest` unit test of rendered output against a temp
  dir; satisfies the `unit` guardrail.
- architecture/Persistence: scopefile is *generated* from frontmatter — sections and
  package state derive from `status`, so the index can never drift.
