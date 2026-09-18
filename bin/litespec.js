#!/usr/bin/env node
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcEntry = path.join(root, 'src', 'cli', 'index.ts');
const tsxBin = path.join(root, 'node_modules', '.bin', 'tsx');

if (existsSync(srcEntry) && existsSync(tsxBin)) {
  // Dev checkout: run straight from source so edits are always live (no stale dist/).
  const { spawnSync } = await import('node:child_process');
  const res = spawnSync(tsxBin, [srcEntry, ...process.argv.slice(2)], { stdio: 'inherit' });
  process.exit(res.status ?? 1);
} else {
  // Published package: run the compiled CLI.
  const { runCli } = await import('../dist/cli/index.js');
  runCli(process.argv).catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
