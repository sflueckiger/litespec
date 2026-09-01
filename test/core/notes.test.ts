import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rootFor } from '../../src/core/paths.js';
import { addNote, readNotes, resolveNote } from '../../src/core/notes.js';
import type { Root } from '../../src/core/paths.js';

let tmp: string;
let root: Root;

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-notes-'));
  root = rootFor(tmp);
});

afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('notes', () => {
  it('creates notes.md on first add and round-trips through list', () => {
    expect(fs.existsSync(root.notes)).toBe(false);
    const n = addNote(root, 'followup', 'write the docs', '0001');
    expect(fs.existsSync(root.notes)).toBe(true);
    expect(n.id).toBe(1);
    const all = readNotes(root);
    expect(all).toHaveLength(1);
    expect(all[0]).toMatchObject({ id: 1, kind: 'followup', text: 'write the docs', from: '0001' });
  });

  it('increments ids monotonically', () => {
    addNote(root, 'followup', 'a', 'x');
    addNote(root, 'idea', 'b', 'y');
    const ids = readNotes(root).map((n) => n.id).sort((p, q) => p - q);
    expect(ids).toEqual([1, 2]);
  });

  it('routes each kind to its own section', () => {
    addNote(root, 'idea', 'an idea', 'discussion');
    addNote(root, 'question', 'a question', 'discussion');
    const content = fs.readFileSync(root.notes, 'utf8');
    const ideaIdx = content.indexOf('an idea');
    const qIdx = content.indexOf('a question');
    expect(content.indexOf('## Ideas')).toBeLessThan(ideaIdx);
    expect(content.indexOf('## Questions')).toBeLessThan(qIdx);
    // idea sits under Ideas, before the Questions section
    expect(ideaIdx).toBeLessThan(content.indexOf('## Questions'));
    const byKind = Object.fromEntries(readNotes(root).map((n) => [n.text, n.kind]));
    expect(byKind['an idea']).toBe('idea');
    expect(byKind['a question']).toBe('question');
  });

  it('resolve removes the entry', () => {
    const a = addNote(root, 'followup', 'a', 'x');
    addNote(root, 'followup', 'b', 'y');
    const removed = resolveNote(root, a.id);
    expect(removed.text).toBe('a');
    const rest = readNotes(root).map((n) => n.text);
    expect(rest).toEqual(['b']);
  });

  it('resolve throws for a missing id', () => {
    expect(() => resolveNote(root, 999)).toThrow(/No note found/);
  });

  it('handles notes without a from', () => {
    const n = addNote(root, 'input', 'bare note', '');
    expect(n.from).toBe('');
    expect(readNotes(root)[0]).toMatchObject({ text: 'bare note', from: '' });
  });
});
