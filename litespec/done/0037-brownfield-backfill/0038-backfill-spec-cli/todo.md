## Agent tasks

- [ ] Create `src/commands/backfill.ts` — `registerBackfillCommand(program)`:
      `litespec backfill <id> --title --apps [--desc] [--type]`; validate id
      format + required flags; error if spec already exists; write spec shell via
      `writeFrontmatter` with `status: done` + skeleton summary/key-files body;
      call `buildIndex`; emit dual output
- [ ] `src/cli/index.ts` — import + register `registerBackfillCommand`
- [ ] `test/cli/backfill.test.ts` — 4 cases:
      (1) creates spec file at `scope/<id>.spec.md` with correct frontmatter,
      (2) regenerates scopefile (id appears in Done section),
      (3) errors if spec already exists,
      (4) `--json` output matches `{ id, specPath }`

## Human tasks

- [ ] Run `litespec backfill 9999-test-feature --title "Test" --apps cli` in a
      temp project and verify the spec appears in `litespec/scope/` and shows
      up in `litespec index` Done section
