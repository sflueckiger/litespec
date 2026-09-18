## How
Extend the registry entry with a detection signal and add a pure `detectAgents`
function, both in `src/core/agents.ts`. Detection derives entirely from the
registry — no separate agent list — so "adding an agent's detection" stays part of
"adding its registry entry".

**Extend `AgentTarget` (src/core/agents.ts):**
- Add `detect: string[]` — project-relative path signals that indicate the repo is
  used with this agent (any one present ⇒ detected).
- Populate the existing entries:
  - `claude.detect = ['.claude', 'CLAUDE.md']`
  - `codex.detect  = ['AGENTS.md', '.codex']`

**Add the detection function (src/core/agents.ts):**
```ts
import fs from 'node:fs';
import path from 'node:path';

/** The ids of agents whose signals are present under `projectDir` (registry order, read-only). */
export function detectAgents(projectDir: string): string[] {
  return Object.values(AGENTS)
    .filter((a) => a.detect.some((sig) => fs.existsSync(path.join(projectDir, sig))))
    .map((a) => a.id);
}
```
- `Object.values(AGENTS)` preserves insertion order (claude, then codex) and yields
  one entry per id, so the result is ordered and inherently deduped.
- Empty when nothing matches; never guesses beyond the declared signals.
- Read-only: it only `fs.existsSync`-checks; changes nothing. Takes a plain
  `projectDir` (not a `Root`) since onboarding may run before litespec is
  initialised.

**Tests — extend `test/core/agents.test.ts`** (add `fs`/`os`/`path` + a temp-dir
`beforeEach`/`afterEach`, mirroring `test/core/config.test.ts`):
- `.claude/` present → `['claude']`;
- `AGENTS.md` present → `['codex']`;
- both `.claude/` and `.codex/` present → `['claude', 'codex']` (registry order);
- nothing present → `[]`.

## How not
- **No separate detection list / hard-coded id set.** Signals live on the registry
  entry (`detect`); `detectAgents` iterates `AGENTS`. Rejected a standalone
  `DETECTORS` map — it would drift from the registry (the exact anti-pattern 0021's
  config-vs-registry split already avoided).
- **Don't resolve ambiguity here.** Multiple matches are all returned in order;
  choosing/confirming is onboarding's job (0026). Detection never picks one.
- **Don't require a litespec project.** `detectAgents` takes a bare `projectDir` and
  does not `requireRoot`, so onboarding can call it on a fresh repo.
- **No mutation / no side effects.** Pure `existsSync` reads; detection must not
  create or write anything.
- **Don't over-broaden signals.** Keep to strong, agent-specific markers
  (`.claude`/`CLAUDE.md`, `AGENTS.md`/`.codex`); avoid generic files that would
  false-positive.

## Conventions followed
- **cli/Patterns — registry as data (single source of truth).** The `detect` signal
  is agent data on the registry entry; `detectAgents` reads it — no parallel list.
- **cli/Structure & Naming** — logic lives in the role-named `core/agents` module;
  `detectAgents` is a small pure function in `core/` (no command code changes here).
- **cli/Language & style** — ESM with explicit `.js`-free node builtins (`node:fs`,
  `node:path`); small pure function.
- **cli/Testing + testing.md** — `vitest` unit coverage against temp dirs for the
  new core function; satisfies the `unit` guardrail (touches core → not exempt).
- **architecture.md — Service layout** — `core/agents` gains a detection mechanic
  alongside the registry; consistent with "reusable mechanics live in `core/*`".
  (Architecture prose gets the detection mention in this work's `:done`.)

## Files to touch
- `src/core/agents.ts` — **modify**. Add `detect: string[]` to `AgentTarget`;
  populate `claude`/`codex`; add `node:fs`/`node:path` imports and the
  `detectAgents(projectDir)` function.
- `test/core/agents.test.ts` — **modify**. Add temp-dir setup + four `detectAgents`
  cases (claude-only, codex-only, both-in-order, none).
