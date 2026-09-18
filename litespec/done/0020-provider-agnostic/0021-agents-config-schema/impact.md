## How
Add an `agents` field to the `Config` zod schema in `src/core/config.ts`:

- `agents: z.array(z.string()).default(['claude'])` on the `Config` object, with a
  short comment: the repo's target agent id(s); default preserves today's
  single-Claude behaviour when the key is absent. Validation that each id is a
  *known* agent is intentionally deferred to when the registry exists (0022) and is
  consulted (0023 install) — the schema stays permissive here.
- No new type export needed: `Config = z.infer<typeof Config>` already picks up the
  new field, so `readConfig(root).agents` is the accessor the rest of the CLI reads
  (0023 install, 0026 onboarding). No separate loader function — that would
  duplicate `readConfig`.
- `readConfig` is unchanged in shape; it already `Config.parse(...)`s, so the
  default applies automatically for existing configs with no `agents:` key.

Tests (new `test/core/config.test.ts`, since none exists):
- absent `agents:` → parses to `['claude']` (backward-compatible default);
- explicit `agents: [claude, codex]` → preserved in order;
- explicit `agents: []` → preserved as empty (default only fills when the key is
  absent);
- non-array / non-string entries → `Config.parse` throws (zod validation at the
  boundary).

## How not
- **No hard-coded agent enum in config.** Rejected `z.enum(['claude', ...])` for
  `agents`: the set of valid agents is owned by the registry (0022), and duplicating
  it in the config schema would create two sources of truth that drift. Keep the
  schema permissive; validate against the registry downstream.
- **No new config-loader function / no separate accessor module.** `readConfig`
  already returns the whole `Config`; a `configuredAgents()` wrapper would be
  redundant indirection at this stage.
- **Don't touch the scaffold config template or install/onboard here.** Surfacing
  `agents:` in the generated `litespec.yaml` and using it belong to 0026/0023; this
  work is schema + loader only. The `.default(['claude'])` makes absence safe until
  then.

## Conventions followed
- **cli/Patterns — Zod schemas are the single source of truth** for config types +
  validation (`z.infer`), parsed at the boundary: the new `agents` field is added to
  the existing `Config` zod object and consumed via the inferred type, exactly like
  `apps`/`guardrails`.
- **cli/Structure & Naming** — the change lives in `core/config.ts` (the `config`
  core module named by role); no command/orchestration code changes.
- **cli/Testing + testing.md** — `config` is a core module slated for unit tests;
  this adds `test/core/config.test.ts` with `vitest`, satisfying the `unit`
  guardrail (this work touches unit-testable core code, so it is *not* exempt).
- **architecture.md — Persistence** ("Config is YAML parsed with the `yaml`
  package") — the new field flows through the same `readConfig` → `parse` →
  `Config.parse` path; no new parsing mechanism introduced.

## Files to touch
- `src/core/config.ts` — add the `agents: z.array(z.string()).default(['claude'])`
  field (with comment) to the `Config` schema. No other change.
- `test/core/config.test.ts` — **new**. `vitest` unit tests covering the four cases
  above (write a temp `litespec.yaml` or call `Config.parse` on objects directly,
  mirroring existing `test/core/*` style).
