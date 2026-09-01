## Agent tasks
- [x] Create `test/cli/done-debrief.test.ts` with vitest imports (`describe`, `it`,
      `expect`, `beforeEach`, `afterEach`) + `fs`/`os`/`path`, importing `runCli`
      from `../../src/cli/index.js` and `writeFrontmatter` from
      `../../src/core/frontmatter.js`.
- [x] Add the temp-root harness: `beforeEach` `fs.mkdtempSync`s a dir, writes a
      `litespec/litespec.yaml` marker, seeds `litespec/wip/<id>/brief.md` via
      `writeFrontmatter` with valid `WorkFrontmatter`
      (`status:'implemented'`, `apps:[]`), saves cwd/argv, `process.chdir(tmp)`;
      `afterEach` restores cwd, `process.argv`, `process.stdout.write`, and
      `fs.rmSync`s the dir.
- [x] Run the transition: stub `process.stdout.write`, then
      `await runCli(['node','litespec','done','<id>','--skip-guardrails'])`.
- [x] Assert `done/<id>/debrief.md` exists (`fs.existsSync`) and its content contains
      `# Debrief — <id>`, `**Finalised:**`, `## Guardrails`, `## Transition`,
      `## Recap`, and the "Guardrails were **skipped**" line.
- [x] Assert the transition ran: `wip/<id>/` no longer exists and
      `scope/<id>.spec.md` was promoted.
- [x] Run `npm test` and confirm the new file passes with the rest of the suite.

## Human tasks
- [ ] _none — test-only change, no manual verification required._
