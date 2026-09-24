## How

### New file — `prompts/ls-ask.md`

Frontmatter: `name: ls-ask`, description covers ad-hoc codebase queries with
permission-gated escalation.

Sections in order:

**Context budget** — `scope/scopefile.md` + `litespec/doc/` are the free tier.
Every read beyond that requires explicit user permission, named one file at a
time. Never read speculatively.

**Steps:**

1. **Answer from the cheap sources first.** Read `scope/scopefile.md` and the
   relevant `litespec/doc/` files (architecture, conventions, testing). Answer
   as fully as possible from these. If the answer is complete, stop.

2. **Escalate with permission — one rung at a time.** If more detail is needed,
   name the exact file(s) that would resolve the question and ask: *"I need to
   read `<path>` to answer this fully — OK?"* Do NOT read ahead; do NOT bundle
   multiple files in one ask. Wait for the go-ahead before each read.

3. **Answer and stop.** Give the answer. Do not continue reading beyond what
   the specific question requires.

**Explicit HOW-NOTs baked into the steps:**
- Do not load the entire `src/` tree speculatively.
- Do not re-ask permission for files the user already approved in this session.
- Do not recite the scopefile back at the user — use it to answer, not summarise it.

## How not

- **Don't make `/ls:ask` load everything first** — progressive disclosure is the
  whole point. A skill that reads all of `src/` upfront defeats the purpose.
- **Don't gate `scopefile.md` or `litespec/doc/`** — these are always-free (no
  permission needed for the cheap tier).

## Conventions followed

- One file per directive: `prompts/ls-ask.md`, `name: ls-ask`
  (prompts conventions: Naming).
- `## Context budget` + `## Steps` structure (prompts conventions: Structure).
- Permission-gated escalation ladder: scopefile+doc → named file → specific code,
  one rung at a time with user's OK (prompts conventions: Patterns).
- No CLI changes — judgement lives in the prompt
  (architecture: Interactions; prompts conventions: Patterns).

## Files to touch

1. `prompts/ls-ask.md` — new file: the skill

## Test coverage exemption

`apps: prompts` only, no `src/` changes. Exempt from `guardrails.unit` per
`doc/testing.md`. Validated by review.
