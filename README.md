# litespec

A **super lightweight, spec-driven workflow for AI-assisted development.** A leaner
alternative to [OpenSpec](https://github.com/Fission-AI/OpenSpec) (the inspiration
for this project) — built so that working on a large app **doesn't** balloon the
agent's context or burn tokens, and with an explicit spine to stop architecture &
convention drift.

## Why

Spec-driven setups tend to bloat: agents read whole spec trees to find the small
slice they need. litespec fixes that with one rule — **progressive disclosure**.

Agents traverse a small, generated **index** (`scopefile`) first, and open a full
document only when they actually need it. Everything else follows from keeping
that index lean and the traversal lazy.

## Does it actually save tokens?

A small head-to-head eval ([`eval/`](eval/)) has Claude Code build the *same* app
from scratch — a Node CLI todo manager — using litespec vs OpenSpec, measured
headless. Across **3 trials each** (Sonnet 4.6, both frameworks producing apps that
pass their tests 3/3):

| | litespec | OpenSpec | diff |
| --- | --- | --- | --- |
| Cost (USD) | **$1.03** | $1.52 | **−33%** |
| Total tokens | **1.93M** | 2.73M | **−29%** |
| Wall-clock time | **281 s** | 372 s | **−25%** |

> ⚠️ **This is a deliberately limited eval** — one small app, one model, one machine,
> three runs. LLM runs are noisy (prompt-cache warmth, API latency, sampling), so treat
> these as a directional smoke test of the "keep context small" idea, **not** a rigorous
> benchmark. Run it yourself: `./eval/run-eval.sh` — see [`eval/README.md`](eval/README.md).

## Goals

1. **Reduce architecture & convention drift** — standardise *how* the codebase is
   built so agents don't reinvent patterns each session.
2. **Keep the codebase always documented** — durable docs are a first-class
   artifact, kept current automatically.
3. **Streamline vibe coding** — especially as the app gets complex.

## Core ideas

- **The scopefile** — a generated index of everything: `header + one-line desc +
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
ls:ideate  →  shape a rough idea into a crisp brief (conversational, no code)
ls:work    →  create a work (or split a big task into a package)
ls:next    →  drive to the next step  (--auto chains, but stops before :go)
ls:check   →  gate: no conflict, no convention break, passes the small-model test
ls:go      →  implement (execute the plan; add required tests)
ls:done    →  promote the result spec, update docs, archive, reindex
ls:pulse   →  see what's in flight + the backlog at a glance
ls:ask     →  answer a codebase question from the scopefile first, gated deep dive
```

For packages: `ls:next --auto <pkg>` drives the full design phase; `ls:go --auto
<pkg>` implements all children — dispatching independent waves as parallel git
worktree workers and merging via the coordinator.

## Getting started

```bash
# one-time: build and put `litespec` on your PATH
npm install && npm run build && npm link

# in any project you want to use litespec in:
litespec scaffold        # stand up litespec/ (doc, wip, scope, done, config)
litespec install         # install the /ls:* commands into your agent (Claude Code)
litespec --help
```

Then run `/ls:onboard` in Claude Code — it detects your stack and agent, fills
`doc/architecture.md` and `doc/conventions/`, and wires up the guardrails.

**Brownfield project?** `/ls:onboard` handles that too (Mode A: bootstrap from
reality). After onboarding, run `/ls:backfill` to survey your existing codebase
and create minimal done-specs for features already built — so the AI doesn't
re-propose them and has a reference point for deep dives.

## Multi-agent support

litespec works with **Claude Code** (default) and **Codex**. The agent registry
maps each agent to its command directory and headless-run argv. `litespec agents
detect` sniffs the repo for signals and proposes the right target; `litespec
install` renders the prompts for the configured agent(s).

## How it's built

- A tiny **`litespec` CLI** (TypeScript/Node) does all *deterministic* mechanics —
  scaffolding, index regeneration, status flips, running guardrails, batch
  execution plumbing (`wave-groups`, `wave-run`, `coordinator-merge`,
  `package-status`, `run-headless`). Every command offers `--json` for agents.
- **Prompt files** (agent-agnostic markdown) do the *judgement* and shell out to
  the CLI. This split is litespec's own token-burn strategy applied to itself.

Everything litespec manages lives under a single `litespec/` directory (led by
`litespec.yaml`), so it stays out of the way of your app's own files.

## License

MIT
