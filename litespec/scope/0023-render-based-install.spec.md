---
id: 0023-render-based-install
title: install renders per configured agent
type: feature
status: done
apps:
  - cli
package: 0020-provider-agnostic
order: 3
desc: >-
  Rewire `litespec install` to render each configured agent through the registry
  overlay instead of copying prompt files verbatim.
---
## Summary
Generalised `litespec install` from one agent to the configured set. Added a local
`resolveAgents(flag, project)` helper: an explicit `--agent` (now comma-separated,
no default) overrides; otherwise the `agents:` list from `litespec.yaml` (via
`findRoot` + `readConfig`); otherwise — no litespec project — `['claude']`. All ids
are validated up front (`ids.map(getAgent)`), so an unknown id or empty list throws
before anything is written. The render-and-write loop from 0022 now runs once per
resolved agent, emitting a per-agent human summary and JSON `{ agents: [{ agent,
installed }] }`. Claude repos install exactly as before. `architecture.md`
Interactions updated. Covered by 3 new `test/cli/install.test.ts` cases.

## Notes
- **`--agent` overrides, not merges.** An explicit `--agent` fully replaces the
  config set (no union) — keep that semantics if extending.
- **Fail-fast is deliberate.** Validation (`getAgent` on every id) runs before any
  mkdir/write, so a bad id in a comma list leaves the filesystem untouched.
- **Multi-agent fan-out to *distinct* dirs is not yet asserted** — only `claude`
  exists in the registry, so the existing tests exercise the loop with one agent
  plus the selection/validation paths. The two-distinct-agents assertion lands in
  0024 when Codex is added.
- Standalone `install` (no litespec project) still works via the `['claude']`
  fallback — install does not `requireRoot`.
