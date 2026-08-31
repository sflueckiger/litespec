---
id: 0002-tighten-convention-checks
title: Tighten convention checking in impact & todo
type: feature
status: implemented
apps:
  - prompts
desc: >-
  Make convention/doc alignment enforced at both impact and todo creation and
  rigorously verified at the :check gate.
---
## Why
Today the loop only *partially* keeps work in line with `doc/`:
- impact is written with conventions loaded (good), but **todo creation doesn't
  consult docs** (e.g. testing conventions that should shape coverage tasks);
- **`:check` assertion #2 is thin** — a one-liner "respects conventions" with no
  method, so it's easy to rubber-stamp (unlike #1 and #3 which spell out how);
- nothing makes impact **cite** which conventions it follows, so alignment relies
  on agent diligence with no reviewable evidence trail.

## What
Convention/doc alignment becomes enforced at *both* creation points and verified
rigorously at the gate:
- the `todo` step loads the relevant conventions + `doc/testing.md`;
- `:check` #2 becomes operational (open each relevant convention section +
  architecture, compare point-by-point, reject on mismatch);
- impact must record a short **"Conventions followed"** note, so alignment is
  explicit and reviewable.
