## Agent tasks
- [x] `src/core/scopefile.ts` — adjust `buildPackageGroups` + `PackageGroup`: replace the `done` count (`children.filter((c) => c.layer === 'scope')`) with `finished = children.filter((c) => c.fm.status === 'implemented' || c.fm.status === 'done').length`; rename the `PackageGroup.done` field to `finished` (keep `fm`/`children`/`total`/`location`). Keep `listPackageManifests`.
- [x] `src/core/scopefile.ts` — rewrite `renderScopefile(root, d)`: gather works `[...d.specs, ...d.wip, ...d.packages.flatMap((p) => p.children)]` (exclude `d.done`); `sectionFor(status)` → Backlog (ideating/briefed/designed) | Ready (checked) | In progress (implemented) | Done (done); work line `- **${id}** ${title} — ${desc || '_no description_'}${pkgSuffix}${statusSuffix} ([${label}](${linkTo(root, location)}))` with `pkgSuffix` = ` — _part of ${fm.package}_` when set, `statusSuffix` = ` — _${fm.status}_` unless done, `label` = `scope ? 'spec' : 'brief'`.
- [x] `src/core/scopefile.ts` — place 📦 package lines: `finished === total` → Done (`_complete_`); `finished >= 1` → In progress (`_partial implementation_`); else all children `checked` → Ready (`_partial implementation_`); else → Backlog (`_partial implementation_`). Line: `- 📦 **${id}** ${title} — ${desc || '_no description_'} — _${label}_${pkgLink}`.
- [x] `src/core/scopefile.ts` — render sections in order **Backlog → Ready → In progress → Done** under `## ` headers; per section concat work+package lines, sort by id (`localeCompare`), `_none_` when empty; update the banner's 2nd line to "> The index of all work by lifecycle (Backlog / Ready / In progress / Done); open a full spec only when needed."
- [x] `test/core/scopefile.test.ts` — rewrite (reuse `spec`/`wipChild`/`packageManifest` helpers): (a) briefed→Backlog, checked→Ready, implemented→In progress, done→Done, each id under the right `## ` header, in-flight work now appears; (b) all-finished package → 📦 `_complete_` under Done; 1-done+1-briefed package → 📦 `_partial implementation_` under In progress AND the briefed child under Backlog tagged `_part of <pkg>_`; (c) empty project → all four headers present, each `_none_`.
- [x] `npm run build` then `npm test` — new scopefile test green + full suite green.

## Human tasks
- [ ] Review the rendered scopefile after `litespec index` on this repo: confirm the four sections read well and package placement matches expectation (e.g. 0003 complete under Done, 0009 under In progress once implemented).

## Test coverage
`guardrails.unit` is on (vitest). Covered by the rewritten `test/core/scopefile.test.ts`
(agent task above) — asserting section bucketing, in-flight visibility, and package
placement — per `doc/testing.md` (core `scopefile` rendered output, temp dir).
