# Architecture

## System overview
litespec is a spec-driven workflow for AI-assisted development, shipped as two
cooperating parts:
- a **`litespec` CLI** (TypeScript/Node) that does all *deterministic* mechanics, and
- **agent prompt files** (`prompts/ls-*.md`) that carry the *judgement* and shell
  out to the CLI.

Everything a project manages lives under a single `litespec/` directory (led by
`litespec.yaml`). The agent traverses a generated index (`scope/scopefile.md`)
first and opens full docs only when needed (progressive disclosure).

## Service layout
The load-bearing split is **deterministic core vs. judgement**:
- `src/cli/index.ts` — Commander wiring + global `--json`; registers each command.
- `src/commands/*` — one `registerXCommand(program)` per file: `scaffold`, `new`,
  `draft`, `status`, `index`, `guardrails`, `done`, `install`, `note`, `agents`
  (`agents detect` reports which agents a repo shows signals for), and batch
  execution plumbing: `wave-groups`, `wave-run`, `coordinator-merge`,
  `package-status`, `run-headless`. `scaffold --agents <list>` persists the
  chosen target agent(s) into `litespec.yaml`.
- `src/core/*` — the reusable mechanics: `schemas` (zod), `frontmatter`,
  `discover`, `scopefile` (index generator), `config`, `guardrails`, `paths`,
  `templates`, `output`, `debrief` (renders the `:done` audit record), `agents`
  (the agent registry: one entry per supported AI, holding its command dir,
  installed-filename mapping, a `render` overlay that adapts the canonical prompt to
  that agent's dialect, and `detect` signals; `detectAgents(projectDir)` returns the
  agents whose signals are present, for onboarding to propose a target).
- `bin/litespec.js` — thin launcher. In a dev checkout (`src/` + `tsx` present) it
  runs the CLI straight from source via `tsx` so edits are always live (no stale
  `dist/`); a published install (dist only) imports `dist/cli/index.js`.
  `src/cli/index.ts` self-runs when it is the entry point (guarded), which also
  powers `npm run dev`.
- `prompts/ls-*.md` — the `/ls:*` directives (judgement); installed into an agent
  by `litespec install`.

## Batch execution subsystem
The batch execution layer lets `/ls:next --auto <pkg>` and `/ls:go --auto <pkg>`
drive an entire package lifecycle automatically. It is built from three
cooperating pieces: the **wave engine** (`src/core/wave-engine.ts`) spawns each
wave's children concurrently in isolated git worktrees and streams prefixed
output; the **coordinator** (`src/core/coordinator.ts`) merges the resulting
branches back to main optimistically, halting on regressions or unresolvable
conflicts; the **headless agent registry** (`src/core/agents.ts`,
`headlessRun`) maps each supported agent id to the argv needed to invoke it
non-interactively. The plumbing commands (`wave-groups`, `wave-run`,
`coordinator-merge`, `package-status`, `run-headless`) expose these as CLI
primitives so the prompt skills can call them via `--json`. See
[batch-execution.md](./batch-execution.md) for the full user guide.

## Interactions
Prompts never do file moves or index regeneration by hand — they **call the CLI**
(`litespec new`, `litespec draft`, `litespec status`, `litespec done`, ...) and read
its `--json` output for structured data. The CLI writes files + regenerates
`scopefile.md`; the agent decides *what* to do. `litespec install` targets the
agent(s) in `litespec.yaml` `agents:` (an explicit `--agent <list>` overrides; no
litespec project → Claude) and, for each agent and each canonical `prompts/ls-*.md`,
writes `agent.render(content)` into that agent's command dir via the `core/agents`
registry (Claude → `.claude/commands/ls/<name>.md`, invocable as `/ls:<name>`;
render is identity for Claude). Adding a new agent is adding a registry entry — see
[adding-an-agent.md](./adding-an-agent.md). `/ls:onboard` ties this together: it runs `litespec agents detect` to propose the
target agent(s), confirms with the user, persists them via `litespec scaffold
--agents`, and finishes with `litespec install`.

## Auth
N/A — litespec is a local CLI + files; no authentication.

## Persistence
Plain files under `litespec/`, no database. **Frontmatter is the single source of
truth**: each work/spec `.md` carries YAML frontmatter (`id`, `title`, `type`,
`status`, `apps`, `package`, `order`, `desc`, and optional `covers` — the backlog
note ids the work was created to resolve), and `scope/scopefile.md` is
*generated* from it by `litespec index` — so the index can never drift. Layout:
`litespec/{doc,wip,scope,done}` + `litespec.yaml` + `notes.md`. On `:done` the
archived `done/<id>/` also gets a `debrief.md` audit record (finalisation
timestamp + per-guardrail run breakdown + transition) — deterministic sections
written by `core/debrief.ts`, plus Recap / new-coverage sections filled by
`/ls:done`. Config is YAML parsed with the `yaml` package; frontmatter via
`gray-matter`. `litespec.yaml` also carries `agents:` — the target agent id(s) the
repo is optimised for (defaults to `[claude]` when absent); the set of *known*
agents is owned by the agent registry, not the config schema. `notes.md` is the
**backlog/parking lot** (deferred follow-ups, ideas, inputs, questions) — a
freeform sectioned file managed by `litespec note add/list/resolve` (not
frontmatter-based; parsed with a small regex in `core/notes.ts`). *Actionable,
deferred* items belong here (via `litespec note add`), not in a spec's `## Notes`
(which is for durable knowledge about the area). The loop wires it in: `:done`
offers to capture follow-ups into it, `:next` surfaces it when nothing is in
flight, `/ls:work --covers <ids>` resolves the notes a new work is created to cover
(recording them in the work's `covers:` frontmatter) so promoting and clearing are
one act, `/ls:pulse` recalls it alongside in-flight work, and `/ls:pulse --resolve`
reconciles it against the scopefile — interactively pruning notes already covered
by in-flight or delivered work so recall doesn't go stale.

## External integrations
N/A beyond npm libraries: `commander` (CLI), `zod` (schemas/validation),
`gray-matter` + `yaml` (parsing).

## Testing strategy
See [testing.md](./testing.md). In short: `vitest` for the CLI/core; prompt files
are validated by review and by dogfooding (driving a real work through the loop).
