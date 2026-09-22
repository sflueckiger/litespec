## Agent tasks

- [ ] `litespec/doc/batch-execution.md` — new file with sections in order:
      "What it does", "The deps: model" (+ ASCII wave diagram), "Running a batch
      — design phase", "Running a batch — implementation phase", "Coordinator
      merge", "Worked example" (3-child package, `--deps` commands, wave output,
      coordinator step)
- [ ] `litespec/doc/architecture.md` — two additions:
      (1) append to the `src/commands/*` list: "wave-groups, wave-run,
      coordinator-merge, package-status, run-headless (plumbing)";
      (2) add "## Batch execution subsystem" paragraph after "Service layout"
      referencing the wave engine, coordinator, headless registry, and
      `doc/batch-execution.md`

## Human tasks

- [ ] Read `litespec/doc/batch-execution.md` and verify the worked example is
      correct and the coordinator halt section is clear

## Test coverage exemption
`apps: shared`. No `src/` or `prompts/` changes. Exempt from `guardrails.unit`
per `doc/testing.md`. Validated by review.
