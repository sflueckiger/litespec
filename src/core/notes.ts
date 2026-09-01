import fs from 'node:fs';
import path from 'node:path';
import type { Root } from './paths.js';
import { NOTES_MD } from './templates.js';

export type NoteKind = 'followup' | 'idea' | 'input' | 'question';

export interface Note {
  id: number;
  kind: NoteKind;
  text: string;
  from: string;
}

/** Note kind -> the `## Section` heading it lives under in notes.md. */
const SECTION: Record<NoteKind, string> = {
  followup: 'Follow-ups',
  idea: 'Ideas',
  input: 'Inputs',
  question: 'Questions',
};

export const NOTE_KINDS = Object.keys(SECTION) as NoteKind[];

function kindOfSection(heading: string): NoteKind | undefined {
  return NOTE_KINDS.find((k) => SECTION[k] === heading);
}

const ENTRY_RE = /^- \[ \] #(\d+) (.*?)(?: _\(from: (.*)\)_)?$/;

function read(root: Root): string {
  if (!fs.existsSync(root.notes)) return NOTES_MD;
  return fs.readFileSync(root.notes, 'utf8');
}

function write(root: Root, content: string): void {
  fs.mkdirSync(path.dirname(root.notes), { recursive: true });
  fs.writeFileSync(root.notes, content);
}

/** Parse all notes with their kind (from the section they sit under). */
export function readNotes(root: Root): Note[] {
  const notes: Note[] = [];
  let kind: NoteKind | undefined;
  for (const line of read(root).split('\n')) {
    const h = line.match(/^## (.+)$/);
    if (h) {
      kind = kindOfSection(h[1].trim());
      continue;
    }
    const m = line.match(ENTRY_RE);
    if (m && kind) {
      notes.push({ id: Number(m[1]), kind, text: m[2], from: m[3] ?? '' });
    }
  }
  return notes;
}

function entryLine(n: Pick<Note, 'id' | 'text' | 'from'>): string {
  const from = n.from ? ` _(from: ${n.from})_` : '';
  return `- [ ] #${n.id} ${n.text}${from}`;
}

/** Append a note under its kind's section, creating notes.md if absent. */
export function addNote(root: Root, kind: NoteKind, text: string, from: string): Note {
  const content = read(root);
  const nextId = readNotes(root).reduce((m, n) => Math.max(m, n.id), 0) + 1;
  const heading = `## ${SECTION[kind]}`;
  const lines = content.split('\n');
  const idx = lines.findIndex((l) => l.trim() === heading);
  if (idx === -1) {
    throw new Error(`notes.md is missing the "${heading}" section.`);
  }
  const note: Note = { id: nextId, kind, text, from };
  // Insert right after the heading (and any existing blank line).
  const insertAt = idx + 1 + (lines[idx + 1]?.trim() === '' ? 1 : 0);
  lines.splice(insertAt, 0, entryLine(note));
  write(root, lines.join("\n"));
  return note;
}

/** Remove the note with `id`. Throws if not found. */
export function resolveNote(root: Root, id: number): Note {
  const notes = readNotes(root);
  const note = notes.find((n) => n.id === id);
  if (!note) throw new Error(`No note found with id #${id}.`);
  const lines = read(root).split('\n');
  const kept = lines.filter((l) => {
    const m = l.match(ENTRY_RE);
    return !(m && Number(m[1]) === id);
  });
  write(root, kept.join("\n"));
  return note;
}

/** One-line rendering for human output. */
export function renderNote(n: Note): string {
  return `#${n.id} [${n.kind}] ${n.text}${n.from ? ` (from: ${n.from})` : ''}`;
}
