# notes — litespec parking lot

> Deferred items captured during work — not urgent, not forgotten.
> Recall with `/ls:pulse`. Managed by `litespec note add/list/resolve`.

## Follow-ups

- [ ] #8 bin/litespec.js dev launcher spawns node_modules/.bin/tsx directly; on Windows the executable shim is tsx.cmd/.ps1, so spawnSync without shell:true may fail to launch (breaking dev on Windows). Consider shell:true on win32, or spawn 'node --import tsx' (Node >=20.6), or resolve the tsx JS entry. _(from: 0028-cli-build-freshness)_
- [ ] #7 No CLI verb to change a scaffolded repo's agents: 'scaffold --agents' only writes on config creation (writeIfMissing). Re-onboarding or switching agents later can't persist via the CLI. Consider 'litespec agents set <list>' (or letting scaffold --agents update an existing config's agents key). _(from: 0026-onboard-detect-confirm)_
## Ideas

## Inputs

## Questions
