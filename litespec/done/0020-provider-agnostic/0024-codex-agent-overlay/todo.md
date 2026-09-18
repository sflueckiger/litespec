## Agent tasks
- [x] In `src/core/agents.ts`, add a `codex` entry to `AGENTS`:
  - [x] `id: 'codex'`, `commandDir: '.codex/prompts'`;
  - [x] `installedName: (f) => f` (identity — keep `ls-<name>.md` → `/ls-<name>`);
  - [x] `render: (c) => c.replace(/\/ls:/g, '/ls-')` (invocation rewrite);
  - [x] `note: 'Invoke as /ls-<name> in Codex.'`.
- [x] Add cases to `test/core/agents.test.ts`:
  - [x] `knownAgentIds()` includes `codex`;
  - [x] `getAgent('codex').commandDir === '.codex/prompts'`;
  - [x] `installedName('ls-work.md') === 'ls-work.md'`;
  - [x] `render('# /ls:work\nsee /ls:next') === '# /ls-work\nsee /ls-next'`;
  - [x] render leaves non-invocation text unchanged.
- [x] Add the multi-agent fan-out case to `test/cli/install.test.ts`:
  - [x] project with `agents:\n  - claude\n  - codex`, run `install` (no flag);
  - [x] assert `.claude/commands/ls/work.md` exists and equals canonical `ls-work.md`;
  - [x] assert `.codex/prompts/ls-work.md` exists, equals `canonical.replace(/\/ls:/g,'/ls-')`, contains `/ls-work`, and contains no `/ls:`.
- [x] Run `litespec guardrails`; make `unit` pass. Confirm `install.ts` was not modified (add-an-entry only).

## Human tasks
- [x] Verified in a real Codex session: `.codex/prompts/ls-pulse.md` and
  `.codex/prompts/ls-next.md` were discovered and invoked as `/ls-pulse` and
  `/ls-next`.
