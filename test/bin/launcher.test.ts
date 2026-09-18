import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

describe('bin/litespec.js launcher', () => {
  it('runs the CLI from source in a dev checkout (no prebuilt dist/ required)', () => {
    // In this checkout src/ + tsx are present, so the launcher runs via source.
    // Success here proves a src change is live without `npm run build`.
    const res = spawnSync(process.execPath, ['bin/litespec.js', '--help'], {
      cwd: repoRoot,
      encoding: 'utf8',
    });
    expect(res.status).toBe(0);
    expect(res.stdout).toContain('litespec');
  });
});
