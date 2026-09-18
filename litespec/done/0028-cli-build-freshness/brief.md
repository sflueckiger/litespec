---
id: 0028-cli-build-freshness
title: Keep the on-PATH CLI fresh (no stale dist/)
type: change
status: implemented
apps:
  - cli
desc: >-
  Make src CLI changes take effect without a manual, easily-forgotten `npm run
  build`, so the on-PATH `litespec` can't silently run stale dist/.
---
## Why
The `litespec` binary on PATH runs `dist/`, but development edits live in `src/`.
So any CLI change is invisible until someone remembers to `npm run build` — a silent
footgun. It has already bitten twice: 0017's template scaffold only took effect once
0018 rebuilt, and verifying Codex (0024) required a manual build before
`install --agent codex` would work. When the running CLI lags the source, guardrails
and dogfooding can pass or fail against the wrong code, which is worse than an
obvious error.

## What
A dev/build workflow where the effective `litespec` reflects the current `src/`
without a remembered manual step:
- Editing `src/` and running the CLI (in this repo) exercises the current code, not
  a stale `dist/` — via a build that happens automatically at the right moment
  (e.g. folded into the guardrail run and/or the install path), or by the on-PATH
  CLI resolving to a source-driven entry.
- No more "did you rebuild?" — the common loop (edit → run/guardrails → install)
  can't silently execute old code.
- Keep it lightweight: don't slow every invocation with an unconditional full
  recompile; freshness should be cheap or incremental.

Outcome: contributors (and dogfooding sessions across agents) stop hitting stale-CLI
surprises; a `src` change is live where it matters without manual bookkeeping.
(The exact mechanism — prebuild hooks, `tsx`-based entry, watch/incremental, or a
freshness check — is a design decision for `:next`.)
