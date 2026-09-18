## How
Write one developer-facing guide, `litespec/doc/adding-an-agent.md`, and link it
from `architecture.md`. Docs-only — no `src/` change, no tests.

**New `litespec/doc/adding-an-agent.md`** (terse, per shared/Language & style):
- **One-line thesis:** adding an agent = adding one entry to the `AGENTS` registry
  in `src/core/agents.ts`; install, detection, and onboarding all flow from it.
- **The registry entry** — document each `AgentTarget` field with what it's for:
  `id`, `commandDir` (project-relative dir the agent reads), `installedName`
  (canonical `ls-*.md` → installed filename), `render` (content overlay:
  invocation syntax / tool names / caveats; identity for a Claude-native agent),
  `note`, `detect` (project-relative signal paths).
- **Worked example: Codex** — show the real entry (from 0024): `commandDir:
  '.codex/prompts'`, identity `installedName` (keeps the `ls-` prefix → `/ls-name`),
  `render: c => c.replace(/\/ls:/g, '/ls-')`, `detect: ['AGENTS.md', '.codex']`.
- **What you get for free** — `litespec install` loops the configured agents and
  writes `render(prompt)` into `commandDir`; `detectAgents` reads `detect`;
  `/ls:onboard` proposes/persists via `agents detect` + `scaffold --agents`.
- **Make it selectable** — add the id to `agents:` in `litespec.yaml` (or
  `--agent`, or let onboarding detect/confirm it).
- **Verify** — `litespec install --agent <id>` renders into the command dir;
  `litespec agents detect` reports the signal; add registry/install tests mirroring
  `test/core/agents.test.ts` + `test/cli/install.test.ts`.
- **Limits/caveats** — `commandDir` is project-relative (a home-dir target, e.g. a
  global `~/.<agent>/`, would need extending `AgentTarget`); `render` is a content
  transform, not prompt tokenization (keep `prompts/ls-*.md` agent-agnostic);
  `scaffold --agents` sets agents at config creation only (see backlog #7).

**Modify `litespec/doc/architecture.md`** — append a pointer to the existing line so
the guide is discoverable: "Adding a new agent is adding a registry entry — see
[adding-an-agent.md](./adding-an-agent.md)."

## How not
- **Don't restate the whole architecture.** Link to it; the guide is a focused
  recipe, not a duplicate of the Service-layout / Interactions prose.
- **Don't put the guide in `doc/conventions/shared/`.** Conventions files are the
  fixed six-section template; a how-to recipe is its own top-level `doc/` page.
- **No code or test changes.** This work only documents behaviour shipped by
  0021–0026; touching code here would be scope creep.
- **Don't duplicate the per-field docs that live in `agents.ts` comments** verbatim
  — summarise their purpose from the user's ("how do I add one") angle.

## Conventions followed
- **shared/Language & style** — terse, "say the load-bearing thing and stop"; the
  guide is a recipe, not prose.
- **shared/Patterns — progressive disclosure** — a short discoverable page linked
  from `architecture.md`, opened only when someone adds an agent; keeps the index
  cheap.
- **shared/Structure** — durable "how it's built" knowledge lives in `doc/`; this
  is a `doc/` page.
- **testing.md — coverage exemption ("where applicable")** — docs-only work touches
  no guardrail-testable code (no `src/`), so it is exempt from the `unit` guardrail;
  `todo.md` states the exemption.
- **architecture.md — "adding a new agent is adding a registry entry"** — the guide
  is the concrete expansion of that stated extension point.

## Files to touch
- `litespec/doc/adding-an-agent.md` — **new**. The guide (recipe + Codex worked
  example + verify + caveats), per the design above.
- `litespec/doc/architecture.md` — **modify**. Append the `see adding-an-agent.md`
  pointer to the "adding a new agent is adding a registry entry" sentence.
