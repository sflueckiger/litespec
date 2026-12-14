#!/usr/bin/env node
// lib/collect.mjs <runs-dir> <results-out-dir>
// Reads every trial under <runs-dir>/<framework>/trial-N/ (result.json, verify.json,
// meta.json), aggregates per-framework stats, and writes summary.json + report.md.

import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const RUNS = process.argv[2];
const OUT = process.argv[3];
if (!RUNS || !OUT) {
  console.error("usage: collect.mjs <runs-dir> <results-out-dir>");
  process.exit(2);
}
mkdirSync(OUT, { recursive: true });

const readJSON = (p) => { try { return JSON.parse(readFileSync(p, "utf8")); } catch { return null; } };

// ---- extract one trial's metrics -------------------------------------------
function trialMetrics(dir) {
  const res = readJSON(join(dir, "result.json"));
  const ver = readJSON(join(dir, "verify.json"));
  const meta = readJSON(join(dir, "meta.json"));
  const u = res?.usage || {};
  const inTok = u.input_tokens || 0;
  const cacheCreate = u.cache_creation_input_tokens || 0;
  const cacheRead = u.cache_read_input_tokens || 0;
  const outTok = u.output_tokens || 0;
  return {
    trial: dir.split("/").pop(),
    ok: Boolean(res && res.is_error === false),
    costUsd: res?.total_cost_usd ?? null,
    totalTokens: inTok + cacheCreate + cacheRead + outTok,
    inputTokens: inTok,
    cacheCreate,
    cacheRead,
    outputTokens: outTok,
    numTurns: res?.num_turns ?? null,
    durationMs: res?.duration_ms ?? null,
    durationApiMs: res?.duration_api_ms ?? null,
    wallMs: meta?.wall_ms ?? null,
    setupMs: meta?.setup_ms ?? null,
    buildPass: ver?.buildPass ?? false,
    probeOk: ver?.probe?.ok ?? false,
    sourceFiles: ver?.sourceFiles ?? null,
    loc: ver?.loc ?? null,
  };
}

// ---- stats helpers ----------------------------------------------------------
const nums = (arr) => arr.filter((x) => typeof x === "number" && !Number.isNaN(x));
function stats(arr) {
  const a = nums(arr);
  if (!a.length) return { mean: null, stdev: null, min: null, max: null, n: 0 };
  const mean = a.reduce((s, x) => s + x, 0) / a.length;
  const variance = a.reduce((s, x) => s + (x - mean) ** 2, 0) / a.length;
  return { mean, stdev: Math.sqrt(variance), min: Math.min(...a), max: Math.max(...a), n: a.length };
}

const METRICS = [
  ["costUsd", "Cost (USD)", (v) => `$${v.toFixed(4)}`],
  ["totalTokens", "Total tokens", (v) => Math.round(v).toLocaleString()],
  ["inputTokens", "Input tokens", (v) => Math.round(v).toLocaleString()],
  ["cacheCreate", "Cache-create tokens", (v) => Math.round(v).toLocaleString()],
  ["cacheRead", "Cache-read tokens", (v) => Math.round(v).toLocaleString()],
  ["outputTokens", "Output tokens", (v) => Math.round(v).toLocaleString()],
  ["numTurns", "Agent turns", (v) => v.toFixed(1)],
  ["durationMs", "Duration (CLI, s)", (v) => (v / 1000).toFixed(1)],
  ["wallMs", "Wall clock (s)", (v) => (v / 1000).toFixed(1)],
  ["sourceFiles", "Source files", (v) => v.toFixed(1)],
  ["loc", "Lines of code", (v) => Math.round(v).toLocaleString()],
];

// ---- gather frameworks ------------------------------------------------------
const frameworks = {};
for (const fw of readdirSync(RUNS)) {
  const fwDir = join(RUNS, fw);
  let trialDirs;
  try { trialDirs = readdirSync(fwDir).filter((d) => d.startsWith("trial-")); } catch { continue; }
  if (!trialDirs.length) continue;
  const trials = trialDirs.sort().map((t) => trialMetrics(join(fwDir, t)));
  const agg = {};
  for (const [key] of METRICS) agg[key] = stats(trials.map((t) => t[key]));
  const passCount = trials.filter((t) => t.buildPass).length;
  const probeCount = trials.filter((t) => t.probeOk).length;
  frameworks[fw] = {
    trials,
    agg,
    buildPassRate: `${passCount}/${trials.length}`,
    probePassRate: `${probeCount}/${trials.length}`,
  };
}

const summary = { runsDir: RUNS, generatedAt: new Date().toISOString(), frameworks };
writeFileSync(join(OUT, "summary.json"), JSON.stringify(summary, null, 2));

// ---- markdown report --------------------------------------------------------
const fwNames = Object.keys(frameworks);
const fmtCell = (st, fmt) =>
  st.mean == null ? "—" : `${fmt(st.mean)} ± ${fmt(st.stdev)}`;

let md = `# litespec vs OpenSpec — eval report\n\n`;
md += `Generated: ${summary.generatedAt}\n\n`;
md += `Each cell is **mean ± stdev** across trials. Model: Sonnet 4.6. `;
md += `Task: build a Node.js CLI todo manager from scratch using each framework's spec workflow.\n\n`;

// headline table
md += `## Summary\n\n`;
md += `| Metric | ${fwNames.join(" | ")} |\n`;
md += `| --- | ${fwNames.map(() => "---").join(" | ")} |\n`;
md += `| Build pass rate | ${fwNames.map((f) => frameworks[f].buildPassRate).join(" | ")} |\n`;
md += `| Functional probe pass | ${fwNames.map((f) => frameworks[f].probePassRate).join(" | ")} |\n`;
for (const [key, label, fmt] of METRICS) {
  md += `| ${label} | ${fwNames.map((f) => fmtCell(frameworks[f].agg[key], fmt)).join(" | ")} |\n`;
}
md += `\n`;

// verdict (only meaningful with exactly two frameworks)
if (fwNames.length === 2) {
  const [a, b] = fwNames;
  const pct = (ka) => {
    const ma = frameworks[a].agg[ka].mean, mb = frameworks[b].agg[ka].mean;
    if (ma == null || mb == null || mb === 0) return null;
    return ((mb - ma) / mb) * 100; // positive => a is lower than b
  };
  const verdictLine = (ka, label) => {
    const p = pct(ka);
    if (p == null) return null;
    const winner = p > 0 ? a : b;
    return `- **${label}**: ${winner} is lower by ${Math.abs(p).toFixed(1)}%.`;
  };
  md += `## Verdict\n\n`;
  for (const [ka, label] of [["totalTokens", "Total tokens"], ["costUsd", "Cost"], ["durationMs", "Time"]]) {
    const line = verdictLine(ka, label);
    if (line) md += `${line}\n`;
  }
  md += `\n> Note: compare only at equal build-pass rate — a cheaper run that fails the tests is not a win.\n\n`;
}

// per-trial detail
md += `## Per-trial detail\n\n`;
for (const f of fwNames) {
  md += `### ${f}\n\n`;
  md += `| Trial | Build | Probe | Cost | Total tok | Turns | CLI s | Wall s | Files | LOC |\n`;
  md += `| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |\n`;
  for (const t of frameworks[f].trials) {
    md += `| ${t.trial} | ${t.buildPass ? "✅" : "❌"} | ${t.probeOk ? "✅" : "❌"} | `;
    md += `${t.costUsd != null ? "$" + t.costUsd.toFixed(4) : "—"} | `;
    md += `${t.totalTokens.toLocaleString()} | ${t.numTurns ?? "—"} | `;
    md += `${t.durationMs != null ? (t.durationMs / 1000).toFixed(1) : "—"} | `;
    md += `${t.wallMs != null ? (t.wallMs / 1000).toFixed(1) : "—"} | `;
    md += `${t.sourceFiles ?? "—"} | ${t.loc ?? "—"} |\n`;
  }
  md += `\n`;
}

writeFileSync(join(OUT, "report.md"), md);
console.log(`Wrote ${join(OUT, "summary.json")} and ${join(OUT, "report.md")}`);
console.log(md);
