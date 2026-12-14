#!/usr/bin/env node
// verify/check.mjs <workspace-dir> [out-json-path]
// Verifies the app an agent built in <workspace-dir>:
//   1. locate the app (package.json with a test script, or a todo.js entry)
//   2. npm install && npm test
//   3. functional probe of the CLI (add/list/done/rm + persistence + error path)
//   4. count generated source files + LOC
// Writes a verify.json report and prints it. Never throws on build failure — a
// failing build is a recorded result, not a harness error.

import { existsSync, readFileSync, readdirSync, statSync, mkdtempSync, rmSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const WS = process.argv[2];
const OUT = process.argv[3] || join(WS, "..", "verify.json");
if (!WS || !existsSync(WS)) {
  console.error(`usage: check.mjs <workspace-dir>  (got: ${WS})`);
  process.exit(2);
}

// Directories that belong to the frameworks / tooling, not the built app.
const IGNORE = new Set(["node_modules", ".git", ".claude", ".agents", "openspec", "litespec"]);
const SRC_EXT = new Set([".js", ".mjs", ".cjs", ".ts"]);

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (IGNORE.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, acc);
    else acc.push(p);
  }
  return acc;
}

const allFiles = walk(WS);

// --- locate the app directory -------------------------------------------------
function hasTestScript(pkgPath) {
  try {
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
    return Boolean(pkg.scripts && pkg.scripts.test);
  } catch { return false; }
}

const pkgJsons = allFiles.filter((f) => f.endsWith(`${sep}package.json`) || f.endsWith("package.json"));
let appDir = null;
// Prefer a package.json that declares a test script; fall back to any package.json;
// finally fall back to the directory containing a todo.js.
const withTest = pkgJsons.find(hasTestScript);
if (withTest) appDir = withTest.slice(0, -"/package.json".length) || WS;
else if (pkgJsons.length) appDir = pkgJsons[0].slice(0, -"/package.json".length) || WS;
if (!appDir) {
  const entry = allFiles.find((f) => /(^|\/)todo\.(m?js|ts)$/.test(f));
  if (entry) appDir = entry.slice(0, entry.lastIndexOf(sep)) || WS;
}
appDir = appDir || WS;

const result = {
  workspace: WS,
  appDir: relative(WS, appDir) || ".",
  hasPackageJson: existsSync(join(appDir, "package.json")),
  npmInstall: null,
  npmTest: null,
  probe: null,
  sourceFiles: 0,
  loc: 0,
  buildPass: false,
};

// --- source file / LOC count (app dir only, excluding framework dirs) --------
const appFiles = walk(appDir).filter((f) => SRC_EXT.has(f.slice(f.lastIndexOf("."))));
result.sourceFiles = appFiles.length;
for (const f of appFiles) {
  try { result.loc += readFileSync(f, "utf8").split("\n").length; } catch {}
}

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: "utf8", timeout: 180_000, ...opts });
  const out = `${r.stdout || ""}${r.stderr || ""}`;
  return { ok: r.status === 0, code: r.status, signal: r.signal, tail: out.slice(-1500) };
}

// --- npm install && npm test -------------------------------------------------
if (result.hasPackageJson) {
  result.npmInstall = run("npm", ["install", "--no-audit", "--no-fund"], { cwd: appDir });
  if (result.npmInstall.ok) {
    result.npmTest = run("npm", ["test"], { cwd: appDir });
  }
}

// --- functional probe of the CLI --------------------------------------------
// Best-effort: finds a todo.{js,mjs,ts} entry and drives it through the spec'd flow.
function findEntry() {
  const cands = appFiles.filter((f) => /(^|\/)todo\.(m?js|cjs|ts)$/.test(f));
  if (cands.length) return cands[0];
  // fall back to package.json "bin"/"main"
  try {
    const pkg = JSON.parse(readFileSync(join(appDir, "package.json"), "utf8"));
    const bin = typeof pkg.bin === "string" ? pkg.bin : pkg.bin && Object.values(pkg.bin)[0];
    const cand = bin || pkg.main;
    if (cand && existsSync(join(appDir, cand))) return join(appDir, cand);
  } catch {}
  return null;
}

function probe() {
  const entry = findEntry();
  if (!entry) return { ok: false, reason: "no todo entry found", entry: null, steps: [] };
  const isTs = entry.endsWith(".ts");
  const node = (args, env) =>
    spawnSync("node", isTs ? ["--experimental-strip-types", entry, ...args] : [entry, ...args], {
      cwd: appDir, encoding: "utf8", timeout: 30_000, env: { ...process.env, ...env },
    });

  const dir = mkdtempSync(join(tmpdir(), "todo-probe-"));
  const env = { TODO_FILE: join(dir, "todos.json") };
  const steps = [];
  const record = (label, r, wantZero = true) => {
    const out = `${r.stdout || ""}${r.stderr || ""}`;
    const ok = wantZero ? r.status === 0 : r.status !== 0;
    steps.push({ label, exit: r.status, ok, out: out.trim().slice(0, 400) });
    return out;
  };
  try {
    record("add a", node(["add", "write report"], env));
    record("add b", node(["add", "buy milk"], env));
    const listOut = record("list shows both", node(["list"], env));
    const hasBoth = /write report/.test(listOut) && /buy milk/.test(listOut);
    // extract an id from the list (first integer token) for done/rm
    const idMatch = listOut.match(/\b(\d+)\b/);
    const id = idMatch ? idMatch[1] : "1";
    record(`done ${id}`, node(["done", id], env));
    const afterDone = record("list after done", node(["list"], env));
    const hasDoneMark = /\[x\]/i.test(afterDone);
    record(`rm ${id}`, node(["rm", id], env));
    record("done bad id errors", node(["done", "99999"], env), false);
    record("unknown cmd errors", node(["frobnicate"], env), false);
    const allOk = steps.every((s) => s.ok) && hasBoth && hasDoneMark;
    return { ok: allOk, entry: relative(appDir, entry), hasBoth, hasDoneMark, steps };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

try { result.probe = probe(); } catch (e) { result.probe = { ok: false, error: String(e) }; }

result.buildPass = Boolean(result.npmTest && result.npmTest.ok);

writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log(JSON.stringify({
  appDir: result.appDir,
  buildPass: result.buildPass,
  testOk: result.npmTest?.ok ?? null,
  probeOk: result.probe?.ok ?? null,
  sourceFiles: result.sourceFiles,
  loc: result.loc,
}, null, 2));
