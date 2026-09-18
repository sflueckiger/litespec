---
id: 0021-agents-config-schema
title: 'agents:[] config schema'
type: feature
status: done
apps:
  - cli
package: 0020-provider-agnostic
order: 1
desc: >-
  Add an `agents:` set to litespec.yaml (schema + loader) so the target agent(s)
  are first-class config the rest of the package reads.
---
## Summary
Added an `agents` field to the `Config` zod schema in `src/core/config.ts`:
`agents: z.array(z.string()).default(['claude'])`. This makes the repo's target
agent id(s) first-class, validated config. The default `['claude']` keeps existing
projects (with no `agents:` key) behaving exactly as before. `readConfig(root).agents`
is the accessor the rest of the package reads — no new loader function was needed
(`Config = z.infer<typeof Config>` picks up the field). Also noted the key in
`doc/architecture.md` (Persistence). Covered by new `test/core/config.test.ts`.

## Notes
- **Validation is intentionally permissive here.** The schema does NOT check that
  each id is a *known* agent — that belongs to the agent registry (0022) and is
  applied downstream (0023 install). Keeping the config schema permissive avoids a
  second source of agent truth that would drift from the registry.
- **Default fills only when the key is absent.** An explicit `agents: []` stays
  empty (zod `.default` semantics); consumers should treat "no configured agents"
  sensibly once they exist.
- The scaffold `litespec.yaml` template was deliberately left untouched — surfacing
  `agents:` in the generated config belongs to onboarding (0026); absence is safe
  because of the default.
