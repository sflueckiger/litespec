# cli conventions

## Language & style
TypeScript, ESM (`"type": "module"`, `NodeNext`). Node ≥20. Strict mode. Import
sibling modules with explicit `.js` extensions (compiled ESM). Small, focused
files; prefer pure functions in `core/` and thin command wrappers in `commands/`.

## Naming
Commands: `src/commands/<name>.ts` exporting `register<Name>Command(program)`.
Core modules named by role (`schemas`, `frontmatter`, `discover`, `scopefile`,
`config`, `guardrails`, `paths`, `output`, `templates`). Work ids are `NNNN-slug`.

## Structure
- `cli/index.ts` builds the Commander program and calls every `registerXCommand`.
- `commands/*` parse args, call `core/*`, and emit via `output.ts`. No business
  logic beyond orchestration.
- `core/*` holds the mechanics and is where logic + types live. `bin/litespec.js`
  only launches `dist/cli/index.js`.

## Patterns
- **`registerXCommand(program)`** per command (modular registration).
- **Dual output**: every command supports global `--json`; use `emit(ctx, human,
  data)` + `ctxOf(cmd)` so agents get JSON and humans get text from one call site.
- **Zod schemas** are the single source of truth for frontmatter/config types +
  validation (`z.infer`); parse at the boundary, trust types after.
- **Frontmatter helpers** (`readFrontmatter`/`writeFrontmatter`/`updateFrontmatter`)
  own all `.md` metadata I/O; `writeFrontmatter` prunes `undefined` (yaml can't dump it).
- **Root resolution** via `paths.ts` (`requireRoot`/`rootFor`/`rel`); never
  hard-code paths. HOW NOT: don't shell out for file ops the CLI already does, and
  don't let a local variable shadow the imported `rel` helper.

## Testing
`vitest`. Unit-test `core/*` (pure logic: schemas, frontmatter, discover,
scopefile) and command behaviour against temp dirs. See ../../testing.md.
