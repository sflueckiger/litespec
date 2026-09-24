## How

### New file — `prompts/ls-backfill.md`

Frontmatter: `name: ls-backfill`, description covers the brownfield backfill use case.

Sections in order:

**Context budget** — broad codebase survey is the deliberate exception (step 1);
after that, only the files needed to fill each individual spec. Mirror the same
pattern as `ls-onboard.md` Mode A step 1.

**Steps:**

1. **Survey the codebase once.** Read directory structure, key source files,
   entry points, config. Aim for feature-level granularity — a "feature" is
   something the AI might propose as a new work (collision-prevention target),
   not a single function or file.

2. **Check existing coverage.** Read `scope/scopefile.md`. Skip anything already
   recorded (done or in-progress) — the backfill only covers the gap.

3. **Propose the feature list.** Present proposed id (next available `NNNN-slug`
   from the scopefile), title, one-line desc, and apps tag for each candidate.
   Wait for explicit approval — do not proceed until the user confirms/trims.

4. **For each approved feature in order:**
   - `litespec backfill <id> --title "<title>" --apps <apps> --desc "<desc>"`
   - Fill `litespec/scope/<id>.spec.md`:
     - `## Summary` — 2–4 sentences: what it does, why it exists, key design
       decisions
     - `## Key files` — short list of load-bearing source files to read first
       for a deep dive

5. Report final scopefile coverage (how many specs added, invite `/ls:pulse`).

## How not

- **Don't propose function-level granularity** — backfilled specs are for
  collision prevention and reference, not full reverse-engineering. One spec per
  discrete feature/module, not one per file.
- **Don't read ahead into code before the user approves the list** — propose from
  the survey, fill details only after approval (gate the expensive reads).
- **Don't use `litespec new work` + `litespec done`** — `litespec backfill` is
  the right primitive; it skips wip/ and guardrails.

## Conventions followed

- One file per directive: `prompts/ls-backfill.md`, `name: ls-backfill`
  (prompts conventions: Naming).
- `## Context budget` + numbered `## Steps` structure (prompts conventions:
  Structure).
- Mechanics via CLI (`litespec backfill`, `litespec index`); judgement in prompt
  (prompts conventions: Patterns / architecture: Interactions).
- Permission-gated: survey first, propose list, wait for approval before filling
  any spec (prompts conventions: Patterns — escalation ladder principle).

## Files to touch

1. `prompts/ls-backfill.md` — new file: the skill

## Test coverage exemption

`apps: prompts` only, no `src/` changes. Exempt from `guardrails.unit` per
`doc/testing.md`. Validated by review.
