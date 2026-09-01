---
id: 0011-pulse-resolve
title: '/ls:pulse --resolve: reconcile notes against scope'
type: feature
status: implemented
apps:
  - prompts
desc: >-
  A --resolve mode for /ls:pulse that reconciles notes.md against the scopefile
  (with interactive escalation into specs) and interactively clears items
  already covered by in-flight or delivered work.
---
## Why
<!-- the problem / motivation -->

The notes backlog goes stale. Follow-ups and ideas get captured, then the work
that covers them ships — but the note lingers, sometimes with text that is now
factually wrong (e.g. #5 still claims "the scopefile lists only implemented work,
so it can't show the frontier" long after 0009 added an In-progress section).
Plain `/ls:pulse` is read-only and never prunes, so recall stays cluttered with
items that are already done or in flight. Reconciling by hand means cross-reading
every note against the scopefile — exactly the cheap-glance the pulse exists to
avoid.

## What
<!-- the result to achieve, in outcome terms -->

`/ls:pulse --resolve` (plain `/ls:pulse` stays read-only and unchanged) does a
reconciliation pass:

- For each open follow-up / idea in `notes.md`, judge whether it is already
  **covered** by work that is in flight or delivered, reading the scopefile
  first and using the /ls:work escalation ladder (ask before opening a named
  `scope/<id>.spec.md`, ask again before touching code) when the index alone is
  ambiguous. Notes with no plausible match are left alone.
- Present the candidates it believes are covered — each with the id/package that
  covers it and a one-line reason — and let the user decide **per item** what to
  do: resolve it (via `litespec note resolve`), rewrite/narrow its text, or keep
  it. Nothing is mutated without the user's explicit choice.
- End with the same at-a-glance pulse report so the user sees the cleaned state.

Out of scope: no new CLI command (reuse `litespec note resolve`); no changes to
plain `/ls:pulse`; no auto-resolve without confirmation.
