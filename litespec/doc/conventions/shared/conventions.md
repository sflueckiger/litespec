# shared conventions

## Language & style
Terse, direct writing in both code comments and prompts. State the *why* only
where it changes behaviour. Keep the token budget small — say the load-bearing
thing and stop.

## Naming
- Work/spec ids: `NNNN-slug` (zero-padded sequential number + kebab slug).
- Statuses (canonical lifecycle): `ideating → briefed → designed → checked →
  implemented → done`. `done` == archived.
- Apps: lowercase (`cli`, `prompts`, `shared`); each maps to
  `doc/conventions/<app>/`.
- Shell binary is `litespec`; agent slash-commands are `/ls:*` (namespace `ls`).

## Structure
All litespec-managed data lives under `litespec/` (`doc`, `wip`, `scope`, `done`,
`litespec.yaml`). Durable truth: `scope/` (what's implemented) + `doc/` (how it's
built). Ephemeral: `wip/`. Archived process artifacts: `done/` (never read without
asking the user).

## Patterns
- **Progressive disclosure**: read the index (`scopefile`), open full docs only
  when needed. Every command/prompt declares its context budget.
- **Permission-gated escalation ladder** for reading below the index: index → the
  named doc → the specific code, one rung at a time, always with the user's OK.
- **Generated, never hand-maintained**: the scopefile is derived from frontmatter.
- **Small works**: split big tasks into a package; a work is small enough when it
  passes the small-model test.

## Testing
Per-app; see each app's conventions and `doc/testing.md`.
