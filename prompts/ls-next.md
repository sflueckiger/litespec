---
name: ls-next
description: The "what now?" driver. Finds the in-flight frontier, disambiguates if multiple works, and runs the next step of a work automatically. `--auto` chains steps but stops before :go.
---

# /ls:next — advance the work

The user shouldn't have to remember which step a work is on. Figure it out and do
the next thing.

## Steps

1. **Find the frontier.** Read `scope/scopefile.md` (cheap, index-level) to see
   every in-flight work and its `status`. Use `litespec status <id>` if you need one.

2. **Disambiguate.** If **nothing** is in flight, surface the backlog
   (`litespec note list`) and offer to promote an item into a work via `/ls:work`
   (or `/ls:pulse` for the full picture), then stop. If **more than one** work is in
   flight, ask the user which to focus on. With one, proceed. Within a package,
   follow `order` to the next unfinished child unless told otherwise.

3. **Run the next step** based on the chosen work's `status`, then update status:

   | status | do | then |
   |--------|----|------|
   | (none)/`ideating` | run `/ls:work` to create the brief | `briefed` |
   | `briefed` | write **impact** → `litespec draft <id> impact`, fill HOW/HOW-NOT + exact file list (load `doc/conventions/<apps>` + `doc/architecture.md`); record a short **"Conventions followed"** note citing which conventions each choice honours | `litespec status <id> designed` |
   | `designed` | write **todo** → `litespec draft <id> todo` (load `doc/conventions/<apps>` + `doc/testing.md` so tasks — incl. coverage — match the docs), split agent vs human tasks; then run `/ls:check` | `checked` on pass |
   | `checked` | run `/ls:go` | `implemented` |
   | `implemented` | run `/ls:done` | `done` |

4. **Stop at human gates.** If the next item is a **human** task in `todo.md`
   (e.g. verification), surface it and wait — don't push past it.

## One step vs `--auto`

- Default: advance **one step** per call so each artifact can be reviewed.
- `--auto`: chain steps automatically **but always stop before `:go`**. Rationale:
  `:go` is the only step that writes real code — design (brief → impact → todo →
  check) can run unattended; implementation is never triggered without an explicit
  `/ls:go`. `--auto` also stops at any human task or a failed `:check`.

## --auto <pkg> — package design phase

When `--auto <pkg>` is given, drive the **entire design phase** for the package:

1. Run `litespec wave-groups <pkg> --json` to get the ordered waves.
2. For each wave (wave 0 first), for each child id in that wave (sequentially):
   a. Run `litespec status <id> --json` to check the child's current status.
   b. If status is `checked`, `implemented`, or `done` — skip it.
   c. Otherwise run brief → impact → todo → `:check` for this child.
      - Stop on any `:check` failure; report which child failed and why; do NOT
        continue to the next child.
3. After all children reach `checked` — present the **review gate**:
   - Run `litespec package-status <pkg>` for the summary table.
   - Print each child's `impact.md` and `todo.md` inline (full content, not a
     summary) so the user can read every design decision before approving.
   - Say: "All N children are checked. Review the designs above, then run
     `/ls:go --auto <pkg>` to proceed to implementation."
   - **STOP** — do not proceed to `:go` without explicit user action.

For parallel implementation of independent children, run `/ls:go --auto <pkg>` —
it dispatches each wave's independent children as concurrent worktree workers.

## Context budget

Scopefile to decide; then only the single chosen work + `doc/` for its tagged
apps. Never load the whole tree or sibling works.
