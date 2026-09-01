---
id: 0009-scopefile-sections-by-status
title: 'Scopefile: all work split into Backlog / Ready / In progress / Done'
type: change
status: done
apps:
  - cli
desc: >-
  Scopefile lists every work in four lifecycle sections (Backlog / Ready / In
  progress / Done) by status, so nothing looks missing and the frontier is
  visible at the index level.
---
## Summary
Reversed 0008's implemented-only scopefile. `renderScopefile` (in
`src/core/scopefile.ts`) now lists **every** work in four lifecycle sections —
**Backlog** (ideating/briefed/designed) → **Ready** (checked) → **In progress**
(implemented) → **Done** (done) — bucketed by `fm.status` via a `sectionFor` helper.
Works render flat, id-sorted, annotated `_part of <pkg>_`; each package also gets a
📦 summary line placed by how many children are *finished* (status implemented or
done): all finished → `_complete_` under Done, ≥1 finished → `_partial
implementation_` under In progress, all-checked → Ready, else Backlog.
`buildPackageGroups` now counts `finished` (implemented|done) rather than scope-layer
only; its `PackageGroup.done` field was renamed to `finished`. No status rename and
no schema/prompt changes — `implemented` stays a status, it just displays under
"In progress". Empty sections render `_none_`. Covered by a rewritten
`test/core/scopefile.test.ts` (bucketing, in-flight visibility, package placement,
empty project); 18 tests green.

## Notes
- Deliberately kept `cli`-only: the four section names are *display* labels, not new
  statuses. If a distinct status is ever wanted for the post-`:go` phase, that's a
  separate schema+prompts change.
- `checked` folds into its own **Ready** section (added late in design at the user's
  request); trivially foldable back into Backlog if the distinction stops earning
  its keep.
- Package section placement derives entirely from children — no package-level status
  is stored, so the index can't drift (architecture/Persistence).
- Backlog note #5 (in-flight duplicate detection via the index) and the 0005
  `ls-pulse` follow-up are now unblocked: the scopefile shows in-flight work again,
  so `/ls:next` and `/ls:pulse` could read the frontier from the index instead of
  crawling `wip/`.
