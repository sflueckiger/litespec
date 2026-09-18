---
id: 0026-onboard-detect-confirm
title: 'onboard: detect + confirm target agents'
type: feature
status: done
apps:
  - cli
  - prompts
package: 0020-provider-agnostic
order: 6
desc: >-
  Wire detect → propose → confirm/override into /ls:onboard, persisting the
  chosen agent set to litespec.yaml.
---
## Summary
Wired agent selection into onboarding, end to end. Added two CLI mechanics so the
prompt never hand-edits config: `litespec agents detect [dir]` (new `commands/agents.ts`,
emits `{ detected }` from `detectAgents`) to *propose*, and `scaffold --agents <list>`
to *persist* (the config template became `configYaml(agents)` in `core/templates.ts`,
baking an `agents:` block; default `['claude']`). `prompts/ls-onboard.md` gained an
agent-selection step in both Mode A and Mode B (detect → confirm/override → carry the
list into `scaffold --agents`), and Close now runs `litespec install` so the repo
ends onboarding with the skills installed. `architecture.md` updated. Covered by new
`test/cli/scaffold.test.ts` + `test/cli/agents-detect.test.ts`.

## Notes
- **`scaffold` sets agents at config-creation only.** `writeIfMissing` is preserved,
  so re-running scaffold on an already-scaffolded repo does NOT update its `agents:`.
  Changing a configured repo's agents later has no CLI verb yet — see the follow-up
  note. Onboarding is fine because it creates the config fresh.
- **Persist vs propose are split on purpose.** `scaffold --agents` just writes what
  it's told (default claude); the detect→confirm judgement lives in the onboard
  prompt, not the mechanic.
- **onboard now installs.** Previously `/ls:onboard` never called `litespec install`;
  it does now, so a freshly onboarded repo is immediately drivable.
