# litespec

A **super lightweight, spec-driven workflow for AI-assisted development.** A leaner
alternative to [OpenSpec](https://github.com/Fission-AI/OpenSpec) (the inspiration
for this project) — built so that working on a large app **doesn't** balloon the
agent's context or burn tokens, and with an explicit spine to stop architecture &
convention drift.

> Status: early. The CLI core and the core-loop prompts work; `onboard`, `ideate`,
> and `sync-docs` are next.

## Why

Spec-driven setups tend to bloat: agents read whole spec trees to find the small
slice they need. litespec fixes that with one rule — **progressive disclosure**.

Agents traverse a small, generated **index** (`scopefile`) first, and open a full
document only when they actually need it. Everything else follows from keeping
that index lean and the traversal lazy.

## Goals

1. **Reduce architecture & convention drift** — standardise *how* the codebase is
   built so agents don't reinvent patterns each session.
2. **Keep the codebase always documented** — durable docs are a first-class
   artifact, kept current automatically.
3. **Streamline vibe coding** — especially as the app gets complex.

## Core ideas

- **The scopefile** — a generated index of everything, `header + one-line desc +
  link`. Read first; the source of truth is per-file frontmatter, so it never drifts.
- **Three layers** (all under a single `litespec/` dir) — `doc/` (how it's built:
  architecture + conventions), `scope/` (what's implemented: result specs),
  `wip/` (what's in flight); finished work is archived to `done/`.
- **Small works, granular by design** — big tasks are split into a *package* of
  small sibling works. Smaller work = less context per step.
- **The small-model test** — a work is "done designing" only when a dumb
  implementer could build it from the index plus a small, bounded slice of code.
  `:check` gates on this before any implementation runs.

## The loop

```
ls:work   →  create a work (or split a big task into a package)
ls:next   →  drive to the next step  (--auto chains, but stops before :go)
ls:check  →  gate: no conflict, no convention break, passes the small-model test
ls:go     →  implement (execute the plan; add required tests)
ls:done   →  promote the result spec, update docs, archive, reindex
```

## How it's built

- A tiny **`ls` CLI** (TypeScript/Node) does all the *deterministic* mechanics —
  scaffolding, index regeneration, status flips, running guardrails. Every command
  offers `--json` for agents.
- **Prompt files** (agent-agnostic markdown) do the *judgement* and shell out to
  the CLI. This split is litespec's own token-burn strategy applied to itself.

```bash
# one-time: build and put `litespec` on your PATH
npm install && npm run build && npm link

# in any project you want to use litespec in:
litespec scaffold        # stand up litespec/ (doc, wip, scope, done, config)
litespec install         # install the /ls:* commands into your agent (Claude Code)
litespec --help
```

Then run `/ls:onboard` (or `/ls:work`) in Claude Code. The shell binary is
`litespec`; the agent slash-commands are `/ls:*`.

Everything litespec manages lives under a single `litespec/` directory (led by
`litespec.yaml`), so it stays out of the way of your app's own files.

## License

MIT
