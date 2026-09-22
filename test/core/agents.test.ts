import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getAgent, knownAgentIds, detectAgents } from '../../src/core/agents.js';

describe('agent registry', () => {
  it('exposes claude among the known agents', () => {
    expect(knownAgentIds()).toContain('claude');
  });

  it('getAgent returns the claude entry', () => {
    const claude = getAgent('claude');
    expect(claude.id).toBe('claude');
    expect(claude.commandDir).toBe('.claude/commands/ls');
  });

  it('getAgent throws a clear error on an unknown id', () => {
    expect(() => getAgent('nope')).toThrow(/Unknown agent "nope"/);
  });

  it('claude maps ls-<name>.md to <name>.md', () => {
    expect(getAgent('claude').installedName('ls-work.md')).toBe('work.md');
  });

  it('claude render is identity (prompts are already Claude-native)', () => {
    const content = '# /ls:work\nsome body\n';
    expect(getAgent('claude').render(content)).toBe(content);
  });

  it('exposes codex among the known agents', () => {
    expect(knownAgentIds()).toContain('codex');
  });

  it('codex installs project-locally and keeps the ls- prefix', () => {
    const codex = getAgent('codex');
    expect(codex.commandDir).toBe('.codex/prompts');
    expect(codex.installedName('ls-work.md')).toBe('ls-work.md');
  });

  it('codex render rewrites /ls: invocation to /ls- and leaves other text alone', () => {
    expect(getAgent('codex').render('# /ls:work\nsee /ls:next')).toBe('# /ls-work\nsee /ls-next');
    expect(getAgent('codex').render('plain body, no invocation')).toBe('plain body, no invocation');
  });

  it('claude headlessRun returns correct argv', () => {
    expect(getAgent('claude').headlessRun('hello world')).toEqual(['claude', '-p', 'hello world']);
  });

  it('codex headlessRun returns correct argv', () => {
    expect(getAgent('codex').headlessRun('hello world')).toEqual(['codex', 'exec', 'hello world']);
  });
});

describe('detectAgents', () => {
  let tmp: string;

  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-detect-'));
  });

  afterEach(() => {
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('detects claude from a .claude/ signal', () => {
    fs.mkdirSync(path.join(tmp, '.claude'));
    expect(detectAgents(tmp)).toEqual(['claude']);
  });

  it('detects codex from an AGENTS.md signal', () => {
    fs.writeFileSync(path.join(tmp, 'AGENTS.md'), '# agents');
    expect(detectAgents(tmp)).toEqual(['codex']);
  });

  it('returns both in registry order when both signals are present', () => {
    fs.mkdirSync(path.join(tmp, '.claude'));
    fs.mkdirSync(path.join(tmp, '.codex'));
    expect(detectAgents(tmp)).toEqual(['claude', 'codex']);
  });

  it('returns an empty list when no signals are present', () => {
    expect(detectAgents(tmp)).toEqual([]);
  });
});
