## Agent tasks
- [x] In `src/core/config.ts`, add `agents: z.array(z.string()).default(['claude'])`
  to the `Config` zod object, with a one-line comment: the repo's target agent
  id(s); default preserves single-Claude behaviour when absent; known-agent
  validation deferred to the registry (0022/0023).
- [x] Confirm no other change is needed: `Config = z.infer<typeof Config>` picks up
  the field, and `readConfig(root).agents` is the accessor (no new function).
- [x] Add `test/core/config.test.ts` (`vitest`, mirroring existing `test/core/*`
  style) covering:
  - [x] absent `agents:` → `['claude']`;
  - [x] explicit `agents: [claude, codex]` → preserved in order;
  - [x] explicit `agents: []` → stays `[]` (default fills only when key absent);
  - [x] invalid entry (non-array / non-string) → `Config.parse` throws.
- [x] Run `litespec guardrails` and make `unit` pass.

## Human tasks
- [x] None. (Unit-testable core change; no manual verification required.)
