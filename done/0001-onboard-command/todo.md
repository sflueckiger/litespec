## Agent tasks
- [x] Create `prompts/ls-onboard.md` with frontmatter (`name: ls-onboard`, `description`).
- [x] Write the **Context budget** section (default cheap; Mode A study is the exception; escalation ladder for reading code).
- [x] Write **Mode A (existing codebase)** steps: study once → `ls scaffold --apps` → pick critical topics (opt-in, scoped) → bootstrap `doc/` for chosen topics → optionally seed `scope/` via `ls new` (off by default) → walk `litespec.yaml` + frameworks into `doc/testing.md`.
- [x] Write **Mode B (fresh)** steps: `ls scaffold` → ask how they want to work → stub `doc/`.
- [x] State the shared close: mark unfilled sections `> _not documented yet_`; end ready for `/ls:work`.
- [x] Verify house style matches `prompts/ls-work.md` / `prompts/ls-check.md`.

## Human tasks
- [ ] Review `prompts/ls-onboard.md` for tone/accuracy and confirm the two-mode split reads well.

## Test coverage
No guardrails enabled in `litespec.yaml` (prompt-only work; no unit-testable code),
so no coverage task required. See finding: guardrail coverage should be "where
applicable" for prompt-only works.
