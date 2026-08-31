## How
`onboard` is a **prompt-only directive** — the judgement (studying the repo,
asking questions, writing `doc/` content) belongs to the agent, and every
deterministic mechanic it needs already exists in the CLI (`ls scaffold`,
`ls new`, `ls index`). So this work adds **one file** and no CLI code.

Add `prompts/ls-onboard.md`, matching the shape of the existing core-loop prompts
(`prompts/ls-work.md` etc.): YAML frontmatter (`name`, `description`) + a body
with a **Context budget** section and numbered **Steps**.

Content requirements (derived from the brief, spelling out both modes):
- Auto-detect Mode A (existing code) vs Mode B (fresh) from whether the repo has code.
- Mode A: study once (the deliberate budget exception) → `ls scaffold --apps ...`
  → pick critical topics (opt-in, scoped; the `doc/architecture.md` headings are
  the checklist) → bootstrap `doc/` for chosen topics only → optionally seed
  `scope/` via `ls new` (off by default) → walk `litespec.yaml` + frameworks,
  recording each into `doc/testing.md`.
- Mode B: `ls scaffold` → ask how they want to work → stub `doc/`.
- Both: leave unfilled sections marked `> _not documented yet_`; end ready for
  `/ls:work`.
- Reuse the permission-gated escalation ladder wording (index → named doc →
  codebase) already used in `ls-work`/`ls-check`, since Mode A reads the codebase.

## How not
- **Do NOT add an `ls onboard` CLI command.** It would just wrap `ls scaffold`
  plus agent work; a thin wrapper adds surface for no determinism gain. Keep the
  CLI mechanical and the orchestration in the prompt.
- Do NOT make onboard exhaustively document the whole codebase — topic-scoped &
  opt-in only (the token-burn rule).
- Do NOT invent a new prompt file format — mirror the existing prompts exactly.

## Files to touch
- `prompts/ls-onboard.md` — **new**. The onboard directive (only file changed).

Bounded surface: one new file, no edits to existing code or prompts. Reference
`prompts/ls-work.md` and `prompts/ls-check.md` for the house style while writing.
