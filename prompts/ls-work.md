---
name: ls-work
description: Create a new litespec work piece — or, for a large task, a package of small sibling works. Use when starting something new (feature, bug, change).
---

# /ls:work — create a work piece

Create a new unit of work. Keep works **small** — small works are the token-burn
strategy: less context per step. If the task is large, split it into a package.

## Context budget

Load the **scopefile only** (`scope/scopefile.md`) to avoid duplicating existing
work. Do NOT read full specs or the whole tree by default.

**Escalation ladder (with permission, in this order).** If the scopefile gives you
a *hunch* that a duplication or conflict exists but you can't confirm it from the
index alone, escalate one rung at a time — asking the user each time:

1. Ask: *"I suspect this overlaps `<id>` — OK to read its full spec(s)?"* → if yes,
   read only the named `scope/<id>.spec.md`.
2. Still unresolved? Ask: *"Still unclear — OK to check the codebase?"* → if yes,
   inspect the relevant code.

Never skip a rung or read ahead without the OK — the budget stays minimal unless
the user opens the next level.

## Steps

1. **Check for duplication.** Read `scope/scopefile.md`. If it clearly already
   exists or conflicts, stop and tell the user. If you only have a *hunch*, use the
   escalation ladder above before deciding.

2. **Judge the size — the small-model test is the ruler.** A work is small enough
   only if, once its `impact` + `todo` are written, a dumb implementer (no
   reasoning, small context) could build it from the scopefile plus a small,
   bounded slice of code. If it can't pass that bar, it's too big → make a package.

3. **Small task → one work:**
   ```
   ls new work "<short name>" --title "<title>" --type <feature|bug|change> --apps <a,b>
   ```
   If this work is promoted from — or otherwise covers — open backlog notes, add
   `--covers <ids>` (comma-separated `#id`s from `litespec note list`). Those notes
   are **resolved immediately** as the work is created, so promoting a note and
   clearing it are one act (no manual `/ls:pulse --resolve` for the promote case).
   Then write the brief body (WHY & WHAT) in the created `wip/<id>/brief.md`:
   - **Why** — the problem / motivation.
   - **What** — the result to achieve, in outcome terms (not implementation).
   Set the `desc:` frontmatter to a one-line summary (this is what the index shows).
   Then run `litespec index` to refresh the scopefile with the correct description
   (`litespec new` reindexes at creation time before the desc is filled, so this
   second call is what makes the description visible immediately).

4. **Large task → a package of sibling works:**
   - Propose the split to the user (the list of small child works) and get approval.
   - `litespec new package "<name>" --title "<title>"`, then for each child:
     `litespec new work "<child>" --package <package-id> --order <n> --apps <...>`
   - **Batch-write the brief for every child up front** (briefs are short & cheap).
     After writing all child briefs and their `desc:` fields, run `litespec index`
     once to refresh the scopefile with the correct descriptions.
   - Do NOT write impact/todo yet — those stay lazy, one work at a time.
   - `--covers <ids>` works on any child too — put it on the child that actually
     delivers the covered note.

5. Tell the user what was created and suggest `/ls:next` to proceed.

The CLI regenerates `scopefile.md` automatically after each `litespec new`.
