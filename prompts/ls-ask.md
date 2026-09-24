---
name: ls-ask
description: Answer a question about the codebase — starts from scopefile +
  litespec/doc/ (free tier), then escalates to source files one at a time with
  explicit user permission. Use this for ad-hoc codebase queries.
---

# /ls:ask — answer a codebase question

Answer as fully as possible from the cheap sources first. Only read source files
when the cheap sources aren't enough — and only with explicit permission, one file
at a time.

## Context budget

**Free tier (always readable, no gate):** `scope/scopefile.md` + all files under
`litespec/doc/` (architecture, conventions, testing).

**Gated:** everything else. Name the exact file(s) needed and ask before reading.
Never load speculatively; never bundle multiple new files into one ask.

## Steps

1. **Answer from the free tier.** Read `scope/scopefile.md` and the relevant
   `litespec/doc/` files. Use them to answer the question as completely as
   possible. If the answer is complete — stop here.

2. **Escalate with permission — one file at a time.** If the free tier isn't
   enough, name the exact file that would resolve the gap and ask:
   *"I need to read `<path>` to answer this fully — OK?"*
   - Wait for a go-ahead before reading.
   - Do NOT bundle multiple new files into one ask.
   - Do NOT re-ask for a file the user already approved in this session.

3. **Answer and stop.** Give the answer. Do not read further files beyond
   what the specific question requires.

## How not

- Do not load the full `src/` tree or all command files speculatively —
  use the scopefile to identify the relevant spec, then read only that file
  if needed.
- Do not recite the scopefile back at the user — use it to answer, not summarise it.
- Do not gate `scopefile.md` or any `litespec/doc/` file — those are always free.
