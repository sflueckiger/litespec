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
  `draft`, `status`, `index`, `guardrails`, `done`, `install`, `note`.
- `src/core/*` — the reusable mechanics: `schemas` (zod), `frontmatter`,
  `discover`, `scopefile` (index generator), `config`, `guardrails`, `paths`,
  `templates`, `output`.
- `bin/litespec.js` — thin launcher that imports `dist/cli/index.js`.
- `prompts/ls-*.md` — the `/ls:*` directives (judgement); installed into an agent
  by `litespec install`.

## Interactions
Prompts never do file moves or index regeneration by hand — they **call the CLI**
(`litespec new`, `litespec draft`, `litespec status`, `litespec done`, ...) and read
its `--json` output for structured data. The CLI writes files + regenerates
`scopefile.md`; the agent decides *what* to do. `litespec install` copies the
prompts into `.claude/commands/ls/<name>.md` so they're invocable as `/ls:<name>`.

## Auth
N/A — litespec is a local CLI + files; no authentication.

## Persistence
Plain files under `litespec/`, no database. **Frontmatter is the single source of
truth**: each work/spec `.md` carries YAML frontmatter (`id`, `title`, `type`,
`status`, `apps`, `package`, `order`, `desc`), and `scope/scopefile.md` is
*generated* from it by `litespec index` — so the index can never drift. Layout:
`litespec/{doc,wip,scope,done}` + `litespec.yaml` + `notes.md`. Config is YAML
parsed with the `yaml` package; frontmatter via `gray-matter`. `notes.md` is the
**backlog/parking lot** (deferred follow-ups, ideas, inputs, questions) — a
freeform sectioned file managed by `litespec note add/list/resolve` (not
frontmatter-based; parsed with a small regex in `core/notes.ts`).

## External integrations
N/A beyond npm libraries: `commander` (CLI), `zod` (schemas/validation),
`gray-matter` + `yaml` (parsing).

## Testing strategy
See [testing.md](./testing.md). In short: `vitest` for the CLI/core; prompt files
are validated by review and by dogfooding (driving a real work through the loop).
