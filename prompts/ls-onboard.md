---
name: ls-onboard
description: One-time setup — scaffold litespec into a repo and interactively bootstrap docs, testing frameworks, and config. Auto-detects an existing codebase (bootstrap from reality) vs a fresh repo (set up from intent).
---

# /ls:onboard — stand litespec up in a repo

Run once per repo. The goal: leave the project ready for `/ls:work`, with an
accurate (for the chosen topics) `doc/`, a correct `litespec.yaml`, a
`doc/testing.md` frameworks table, and a generated scopefile.

Auto-detect the mode from whether the repo already has code:
**Mode A** (existing codebase) — bootstrap from reality.
**Mode B** (fresh/greenfield) — set up from intent.

## Context budget

Cheap by default. The one deliberate exception is **Mode A step 1**, which reads
the repo broadly *once* to understand it. After that, stay lean. If you later need
to re-read code to resolve a specific doc question, use the escalation ladder — one
rung at a time, with the user's OK: index → the named doc → the specific code. Never
read ahead without permission.

## Mode A — existing codebase (bootstrap from reality)

1. **Study the codebase once** — structure, apps, and patterns. (The budget
   exception.)
2. **Choose the target agent(s).** Run `litespec agents detect` to propose the
   agent(s) this repo shows signals for; show the result and ask the user to confirm
   or override (pick from the supported list; multiple allowed). If nothing is
   detected, ask outright. Carry the confirmed comma-separated list forward.
3. **Scaffold** — `litespec scaffold --apps <app-1,app-2,...> --agents <confirmed-agents>`
   (the apps you detected + the agent(s) chosen above).
4. **Pick critical topics (opt-in, scoped — not the whole codebase).** Propose a
   checklist and let the user choose what to backfill. The checklist **is** the
   `doc/architecture.md` headings — System overview, Service layout, Interactions,
   Auth, Persistence, External integrations, Testing strategy — plus which apps to
   prepare conventions for. Don't document everything; document what's load-bearing.
5. **Bootstrap `doc/` for the chosen topics only** — fill the selected sections of
   `doc/architecture.md` and the relevant `doc/conventions/<app>/` files from what
   the code actually does. Leave everything else marked `> _not documented yet_`.
6. **Seed `scope/` (opt-in, OFF by default).** Only if the user opts in, record the
   chosen critical features as initial specs (`litespec new work ...`) — *not* a full
   reverse-engineering. Otherwise leave `scope/` empty.
7. **Walk `litespec.yaml` + testing frameworks step by step.** Infer guardrail
   defaults from the repo (detect existing unit/api/e2e setups and propose turning
   them on). For each enabled guardrail, capture **which framework**, **how to run
   it**, and **where tests live** — writing that into `doc/testing.md`'s
   `## Frameworks` table and the matching `commands:` in `litespec.yaml`. Confirm
   each choice with the user.

## Mode B — fresh / greenfield (set up from intent)

1. **Choose the target agent(s).** Run `litespec agents detect` to propose; confirm
   or override with the user (supported list, multiple allowed; ask outright if none
   detected). Carry the confirmed comma-separated list forward.
2. **Scaffold** — `litespec scaffold --apps <apps> --agents <confirmed-agents>` (ask
   which apps if unclear).
3. **Walk `litespec.yaml` + frameworks by asking, not inferring** — which apps,
   which guardrails, `block_on_fail`, and for each enabled guardrail the
   framework / how-to-run / where (recorded in `doc/testing.md`).
4. **Stub `doc/`** — leave the skeleton's `> _not documented yet_` markers in
   place; they get filled as the first works land (via `:go` / `:done`).

## Close (both modes)

- Every unfilled `doc/` section stays explicitly marked `> _not documented yet_`
  so gaps are visible, not silent.
- Run `litespec index` (implicit after any `litespec new`) so the scopefile reflects reality.
- **Install the skills** — `litespec install` renders the `/ls:*` prompts for the
  configured agent(s) into their command dir(s), so the repo is ready to drive.
- Tell the user onboarding is complete and suggest `/ls:work` (or `/ls:ideate`).
