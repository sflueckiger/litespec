## Agent tasks
- [x] `src/core/scopefile.ts`: add `location?: string` to `PackageGroup`; set it in `buildPackageGroups` from the manifest / wip package.
- [x] `src/core/scopefile.ts`: rewrite `renderScopefile` to a single flat id-sorted list (work / package partial|complete / child `part of <pkg>`), implemented-only; remove In-flight and Archived sections; add an `entryLine` helper.
- [x] Build clean; regenerate the repo scopefile (`litespec index`) and eyeball it.

## Coverage tasks (unit guardrail: vitest — per doc/testing.md)
- [x] `test/core/scopefile.test.ts`: rewrite to the new model — standalone work, a partial package (1 done child + 1 in-flight child) shown once as `partial implementation`, the done child annotated `part of <pkg>`, and assert the in-flight child does NOT appear anywhere; plus empty-project case.
- [x] `npm test` green.

## Human tasks
- [ ] Eyeball the regenerated scopefile against the target structure.
