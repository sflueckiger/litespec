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
   (Future: `/ls:ideate` will consume captured ideas.)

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

## Context budget

Scopefile to decide; then only the single chosen work + `doc/` for its tagged
apps. Never load the whole tree or sibling works.
