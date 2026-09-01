## How
<!-- architecture & implementation design. Name EXACT targets:
     files, symbols, functions to add/change. Bound the code surface. -->

Prompt-only change. Edit **assertion #4 of `prompts/ls-check.md`** (currently lines
38–41, "Test coverage is planned.") to encode the "where applicable" exemption
already documented in `doc/testing.md`. No other assertion, no CLI, no config.

Rewrite #4 so it says, in the prompt's terse imperative voice:
- For every guardrail enabled in `litespec.yaml` (`unit` / `api` / `e2e`) **whose
  kind of code this work actually touches**, `todo.md` must include a task to add
  tests of that kind, using the framework in `doc/testing.md`.
- **Exemption ("where applicable"):** a work that touches no guardrail-testable code
  — e.g. a prompt-only work (`apps:` is `prompts` only, no `src/` changes) — is
  exempt from the coverage-task requirement and passes #4 on that basis. It must say
  so (todo should note the exemption), not silently skip.
- Keep the teeth for the normal case: a work that *does* touch testable code with no
  matching coverage task still fails the gate.

Point to `doc/testing.md` as the source of truth for what "where applicable" means,
so the prompt and the doc can't drift. This is a pure wording change to one
assertion — the surrounding Context budget / Outcome sections are untouched.

## How not
<!-- rejected approaches, so they aren't re-litigated -->

- **Don't drop the coverage requirement** or soften it for works that touch code —
  the guardrail's whole point (tests run *and* coverage required) stays for anything
  with a testable surface. Only the genuinely-untestable case is exempted.
- **Don't restate the full exemption rule in the prompt** — reference
  `doc/testing.md` so there's one source of truth (the doc already carries the "where
  applicable" wording); the prompt states the exemption and cites the doc.
- **No CLI enforcement** (e.g. a `litespec` check that inspects `apps`/diff). Whether
  a work touches testable code is a judgement call at the gate — judgement lives in
  the prompt, not the CLI.
- **Don't touch `litespec.yaml` or other assertions** — out of scope.

## Files to touch
<!-- the small, explicit list a dumb implementer can work through -->

- `prompts/ls-check.md` — rewrite assertion #4 (lines 38–41) to add the prompt-only
  / "where applicable" exemption and cite `doc/testing.md`. Nothing else in the file
  changes.

_(No source/tests touched — prompt-only work; see Conventions followed.)_

## Conventions followed

- **prompts/language & style** — terse imperative; states *why* only where it
  changes behaviour (the exemption's rationale: no testable surface). Edits one
  existing assertion in place; invents no new section shape (mirrors surrounding
  assertions).
- **Judgement in prompts, mechanics in the CLI** (prompts + architecture) — "does
  this work touch testable code?" is a gate judgement, kept in the prompt; no CLI
  change.
- **Single source of truth** — the exemption references `doc/testing.md` rather than
  re-deriving it, so prompt and doc stay consistent (shared: progressive
  disclosure / durable truth in `doc/`).
- **Testing** (testing.md) — this work is itself prompt-only, so it's exempt under
  the very rule it encodes; validated by review + dogfooding (the next prompt-only
  work through `:check` should pass #4 cleanly by the written rule, not by luck).
