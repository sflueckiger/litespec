# eval — litespec vs OpenSpec

A small harness that measures **token consumption** and **time** when an AI agent (Claude Code,
run headless) builds the *same* application from scratch using two spec-driven workflows:

- **litespec** (this repo) — `/ls:*` commands
- [**OpenSpec**](https://github.com/Fission-AI/OpenSpec) — `/openspec-*` skills

> ⚠️ **This is a deliberately limited eval.** It builds one small app (a CLI todo manager) with
> one model, on one machine, a handful of times. LLM runs are non-deterministic and sensitive to
> prompt-cache warmth, API latency, and the exact task. Treat the numbers as a directional smoke
> test of litespec's "keep context small" goal — **not** a rigorous benchmark. Re-run it yourself
> and judge from your own numbers.

## Latest results

3 trials each, Claude **Sonnet 4.6**, building the CLI todo manager in `task/app-spec.md`.
Both frameworks produced apps that passed their own tests and the functional probe in all 3 runs,
so this is a like-for-like comparison. Cells are **mean ± stdev**.

| Metric | litespec | OpenSpec |
| --- | --- | --- |
| Build pass rate | 3/3 | 3/3 |
| Functional probe pass | 3/3 | 3/3 |
| **Cost (USD)** | **$1.03 ± $0.07** | $1.52 ± $0.12 |
| **Total tokens** | **1.93M ± 0.15M** | 2.73M ± 0.24M |
| **Wall clock (s)** | **281.8 ± 19.4** | 372.9 ± 32.3 |
| Output tokens | 15,403 ± 802 | 21,157 ± 1,635 |
| Cache-read tokens | 1.88M ± 0.15M | 2.64M ± 0.24M |
| Agent turns | 67.0 ± 2.4 | 63.3 ± 4.5 |
| Lines of code | 245 ± 42 | 249 ± 39 |

Verdict for this task: litespec used **~33% less cost**, **~29% fewer tokens**, and **~25% less
time** at equal build quality. (Your mileage will vary — see the disclaimer above.)

## How it works

For each framework, for each trial:

1. **Setup** (not measured) — build/install the framework CLI and scaffold it into a fresh,
   empty workspace.
2. **Build** (measured) — one `claude -p … --output-format json` headless session asks the agent
   to build the app end-to-end using that framework's spec workflow. The JSON result carries
   `usage` (input/output/cache tokens), `total_cost_usd`, `duration_ms`, and `num_turns` — the
   entire metric source, no SDK required.
3. **Verify** — `npm install && npm test` in the generated app, plus a functional probe of the
   CLI (add / list / done / rm + error paths). A build that fails its tests is reported, never
   counted as a win.

Trials are **interleaved** across frameworks (litespec-1, openspec-1, litespec-2, …) so transient
API-latency variance is shared rather than biasing one side. The build task
(`task/app-spec.md`) is byte-identical for both frameworks; only a ~5-line preamble naming each
framework's commands differs.

## Usage

Run from the repo root (the harness builds + `npm link`s this repo's CLI on first use):

```bash
# smoke test: 1 trial each, validates the whole pipeline
./eval/run-eval.sh --trials 1

# full run: 3 trials each (default)
./eval/run-eval.sh

# options
./eval/run-eval.sh --trials 5 --model sonnet --max-turns 200 --frameworks litespec,openspec
```

Requirements: Node 20+, a working `claude` CLI (Claude Code) authenticated for headless use, and
network access (OpenSpec is installed from npm on first run). Each build spends real API budget.

## Outputs

- `eval/runs/<timestamp>/<framework>/trial-N/` — `workspace/` (the built app), `result.json` (raw
  metrics), `verify.json`, `build.log`, `setup.log`, `meta.json`.
- `eval/results/<timestamp>/report.md` — side-by-side comparison (mean ± stdev) + per-trial detail.
- `eval/results/<timestamp>/summary.json` — machine-readable aggregates.

(Both `runs/` and `results/` are gitignored.)

## Fairness notes

Same model, machine, task spec, `--max-turns` cap, and `--dangerously-skip-permissions` for both;
fresh workspace per trial. Caching makes raw input-token counts misleading, so **cost (USD)** is
the fairest single headline alongside total tokens. Uncontrollable: sampling nondeterminism, API
latency, prompt-cache warmth — mitigated only partially by multiple interleaved trials.

## Layout

```
eval/
  run-eval.sh                 orchestrator
  setup/{litespec,openspec}.sh  framework install + scaffold
  task/app-spec.md            shared build task
  task/preamble-*.md          per-framework command preamble
  verify/check.mjs            build + functional verification
  lib/collect.mjs             aggregation → report.md + summary.json
```
