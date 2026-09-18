import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { stringify } from 'yaml';
import { Config, readConfig } from '../../src/core/config.js';
import type { Root } from '../../src/core/paths.js';

let tmp: string;

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-config-'));
});

afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

/** Write a litespec.yaml in the temp dir and load it via readConfig. */
function loadConfig(obj: unknown) {
  const file = path.join(tmp, 'litespec.yaml');
  fs.writeFileSync(file, stringify(obj ?? {}));
  return readConfig({ config: file } as Root);
}

describe('config agents field', () => {
  it('defaults to ["claude"] when absent (backward-compatible)', () => {
    expect(Config.parse({}).agents).toEqual(['claude']);
    expect(loadConfig({}).agents).toEqual(['claude']);
  });

  it('preserves an explicit list in order', () => {
    expect(Config.parse({ agents: ['claude', 'codex'] }).agents).toEqual(['claude', 'codex']);
    expect(loadConfig({ agents: ['claude', 'codex'] }).agents).toEqual(['claude', 'codex']);
  });

  it('preserves an explicit empty list (default fills only when absent)', () => {
    expect(Config.parse({ agents: [] }).agents).toEqual([]);
  });

  it('throws on invalid agents (non-array / non-string entries)', () => {
    expect(() => Config.parse({ agents: 'claude' })).toThrow();
    expect(() => Config.parse({ agents: [1, 2] })).toThrow();
  });
});
