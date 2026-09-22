## Agent tasks

- [ ] `src/commands/package-status.ts` — new file: `registerPackageStatusCommand(program)`:
      `litespec package-status <pkg>` discovers the package children (via
      `discover`), sorts by `order`, emits each child's `id`, `title`, `status`,
      `order` as JSON array `{ children: [...] }` and a human-readable table
- [ ] `src/cli/index.ts` — import and register `registerPackageStatusCommand`
- [ ] `prompts/ls-next.md` — add `## --auto <pkg> mode` section (after "One step
      vs `--auto`"): enumerate waves via `litespec wave-groups <pkg> --json`,
      iterate children sequentially (brief→impact→todo→check), stop on :check
      failure, present review gate after all `checked` (print impact+todo inline,
      instruct user to run `/ls:go --auto <pkg>`)
- [ ] `prompts/ls-go.md` — add `## --auto <pkg> mode` section: precondition check,
      enumerate waves, iterate children sequentially (go→done per child), stop on
      failure, report package complete when all done; write the wave dispatch step
      as a single atomic paragraph so 0035 can swap in parallel dispatch cleanly
- [ ] `test/cli/package-status.test.ts` — new file, vitest:
      - package with 3 children → emits correct child ids + statuses
      - unknown package id → throws error
      - `--json` flag → output parses as `{ children: [...] }`
- [ ] Run `npm test` — all pass

## Human tasks

- [ ] Manually invoke `/ls:next --auto 0029-batch-parallel-execution` on a test
      package (after 0030 + 0031 are implemented) and verify the design phase runs
      and presents the review gate

## Test coverage note
`guardrails.unit` is on; apps: cli + prompts. CLI change (`package-status`)
covered by `test/cli/package-status.test.ts`. Prompts are not unit-tested per
`doc/testing.md` — validated by review and dogfooding.
