---
id: 0013-done-debrief
title: 'Write a debrief.md audit record on :done'
type: feature
status: implemented
apps:
  - cli
  - prompts
desc: >-
  On `litespec done`, write a verbose debrief.md audit record into done/<id>/
  capturing when the work was finalised and a detailed per-guardrail run
  breakdown — a durable audit trail beyond the terse pass count.
---
## Why
<!-- the problem / motivation -->

When a work is finalised, the rich finalisation detail is lost. The scope spec keeps
the durable *what* (Summary/Notes), and `done/` keeps the frozen process artifacts
(brief/impact/todo) — but nothing records *how finalisation went*: when it happened,
and which guardrails actually ran with what result. Today that only exists as
transient terminal output ("18/18 vitest, ✓ unit") that scrolls away. For an audit
trail down the road — "was this work's gate green when it shipped, and when?" —
there's no persisted answer.

## What
<!-- the result to achieve, in outcome terms -->

`litespec done <id>` writes a `debrief.md` into the work's `done/<id>/` archive
directory alongside the existing brief/impact/todo. It is an audit record — rarely
opened, so it can be verbose — containing at least:

- **Finalisation timestamp** — when the work was marked done.
- **Identity** — id, title, type, apps.
- **Guardrail breakdown** — each guardrail that ran (`unit` / `api` / `e2e`), its
  configured command, and its result (pass/fail, plus a summary like test counts),
  rather than a single aggregate pass count. Guardrails that were disabled or exempt
  are shown as such.
- **New coverage this work added** — an explicit list of the guardrail coverage the
  work itself introduced (e.g. the new test files / cases), not just the aggregate
  run result.
- **Transition record** — what was promoted (the scope spec path) and archived.
- **Recap** — the judgement prose recap of what actually shipped (the narrative, not
  just the facts).

The deterministic facts (timestamp, identity, guardrail run results, transition) are
produced mechanically by the `done` transition; the judgement parts (Recap, the
new-coverage list) are filled by `/ls:done` right after — the same way it already
fills the spec `## Summary`. It lands automatically (no separate command, no extra
step), and although `done/` is "never read without asking", the debrief is the audit
copy the finalisation flow itself writes and fills.

Out of scope: no change to what `scope/` specs contain; no new top-level command; no
reformat of the existing brief/impact/todo archival.
