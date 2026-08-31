---
name: ls-done
description: Finalise a work — run guardrails, promote its result spec to scope/, update docs, archive the working docs to done/, and reindex.
---

# /ls:done — finalise the work

Turns an implemented work into durable truth and clears it out of `wip/`.

## Precondition

Status should be `implemented` (i.e. `/ls:go` finished). Any human verification
tasks in `todo.md` should be resolved first — check with the user if unsure.

## Steps

1. **Update `doc/` first (while the work is still in `wip/`).** If this work
   changed architecture or introduced/altered a convention, edit the relevant
   `doc/architecture.md` sections and `doc/conventions/<apps>` files now. This is
   what keeps the docs current automatically. If a new pattern was established,
   record it (and any anti-pattern under "HOW NOT"). Also fill any newly-relevant
   `doc/testing.md` framework rows.

2. **Run the transition:**
   ```
   ls done <id>
   ```
   This runs guardrails (blocks on failure if `block_on_fail`), promotes
   `scope/<id>.spec.md` (frontmatter `status: done`), archives `brief`/`impact`/
   `todo` to `done/<id>/` (removing the work from `wip/`), and regenerates the
   scopefile. If a package's last child is finished, the package is archived too.

3. **Fill the spec summary.** Open the generated `scope/<id>.spec.md` and write
   the `## Summary` (what was actually implemented) and `## Notes`. Keep the
   `desc:` frontmatter accurate — it's the one-liner the scopefile shows.

4. Confirm to the user, and suggest `/ls:next` to continue (e.g. the next child in
   a package).

## Note

`done/` holds process artifacts only and is **never read without asking the user**.
The durable record lives in `scope/`.
