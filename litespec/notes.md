# notes — litespec parking lot

> Deferred items captured during work — not urgent, not forgotten.
> Recall with `/ls:pulse`. Managed by `litespec note add/list/resolve`.

## Follow-ups

- [ ] #8 bin/litespec.js dev launcher spawns node_modules/.bin/tsx directly; on Windows the executable shim is tsx.cmd/.ps1, so spawnSync without shell:true may fail to launch (breaking dev on Windows). Consider shell:true on win32, or spawn 'node --import tsx' (Node >=20.6), or resolve the tsx JS entry. _(from: 0028-cli-build-freshness)_
- [ ] #7 No CLI verb to change a scaffolded repo's agents: 'scaffold --agents' only writes on config creation (writeIfMissing). Re-onboarding or switching agents later can't persist via the CLI. Consider 'litespec agents set <list>' (or letting scaffold --agents update an existing config's agents key). _(from: 0026-onboard-detect-confirm)_
- [ ] #6 litespec new work/package regenerates scopefile immediately, before the agent writes the brief's desc, so freshly created works always show 'no description' in the index until a manual 'litespec index'. Consider reindexing after brief authoring, or making new emit a hint to reindex. _(from: 0020-provider-agnostic)_
## Ideas

## Inputs

## Questions
