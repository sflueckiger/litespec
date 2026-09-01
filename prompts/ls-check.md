---
name: ls-check
description: The gate a work must pass before :go. Checks scope conflicts, convention violations, and the small-model test. Cheap, index-level; run freely.
---

# /ls:check — gate before implementation

`:go` must not run until this passes. Keep it cheap — read the index and the
work's own design, not the whole codebase.

## Context budget

`scope/scopefile.md` + `doc/conventions/<tagged-apps>` + `doc/architecture.md` +
the work's own `impact.md` / `todo.md`. Nothing else.

## Assertions

1. **No scope conflict.** Against the scopefile, the work doesn't duplicate or
   contradict something already implemented. If the index only gives a *hunch* of
   overlap, escalate with permission — one rung at a time: first ask to read the
   suspected `scope/<id>.spec.md`, then (if still unclear) ask to check the
   codebase. Never read ahead without the user's OK.

2. **No convention violation (check, don't rubber-stamp).** Open each relevant
   `doc/conventions/<app>` (for the work's tagged apps) and the pertinent
   `doc/architecture.md` sections, and compare the design in `impact.md`
   **point-by-point** against them. Reject on any mismatch — name the convention
   and the conflicting choice. Confirm impact's **"Conventions followed"** note is
   present *and* accurate (each cited convention actually applies). If the docs are
   silent on something the design assumes, flag it (it may be undocumented drift).

3. **The small-model test (the hard gate).** `impact.md` + `todo.md` must:
   - name **exact targets** — specific files, symbols, functions — not vague areas;
   - list a **bounded, small** set of files to touch;
   - contain **no open decisions** left for `:go` (all design is made here);
   - have **atomic, ordered** todo steps.

4. **Test coverage is planned (where applicable).** For every guardrail enabled in
   `litespec.yaml` (`unit` / `api` / `e2e`) **whose kind of code this work actually
   touches**, `todo.md` must include a task to add tests of that kind covering this
   work, written with the framework recorded in `doc/testing.md`. Such a guardrail
   with no coverage task fails the gate.
   - **Exemption:** a work that touches no guardrail-testable code — e.g. a
     prompt-only work (`apps:` is `prompts` only, no `src/` changes) — is exempt and
     passes #4 on that basis. `todo.md` must *state* the exemption (don't silently
     skip). See `doc/testing.md` (source of truth) for the "where applicable" rule.

## Outcome

- **Pass:** `litespec status <id> checked`. The work is ready for `/ls:go`.
- **Fail (under-designed):** send it back — improve `impact`/`todo`, keep status
  `designed`.
- **Fail (too big):** it can't pass the small-model test → split it into a package
  via `/ls:work`.
