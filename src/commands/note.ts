import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import {
  addNote,
  readNotes,
  resolveNote,
  renderNote,
  NOTE_KINDS,
  type NoteKind,
} from '../core/notes.js';
import { emit, ctxOf } from '../core/output.js';

function parseKind(value: string): NoteKind {
  if (!(NOTE_KINDS as string[]).includes(value)) {
    throw new Error(`Invalid --kind "${value}". Expected: ${NOTE_KINDS.join(', ')}`);
  }
  return value as NoteKind;
}

export function registerNoteCommand(program: Command): void {
  const cmd = program.command('note').description('Manage the notes backlog (litespec/notes.md)');

  cmd
    .command('add <text>')
    .description('Add a note to the backlog')
    .option('--kind <kind>', `one of: ${NOTE_KINDS.join(', ')}`, 'followup')
    .option('--from <origin>', 'provenance (work id or "discussion")', 'discussion')
    .action((text: string, opts: { kind: string; from: string }, sub: Command) => {
      const root = requireRoot();
      const note = addNote(root, parseKind(opts.kind), text, opts.from);
      emit(ctxOf(sub), `Noted ${renderNote(note)}`, note);
    });

  cmd
    .command('list')
    .description('List the backlog')
    .option('--kind <kind>', `filter by kind: ${NOTE_KINDS.join(', ')}`)
    .action((opts: { kind?: string }, sub: Command) => {
      const root = requireRoot();
      const kind = opts.kind ? parseKind(opts.kind) : undefined;
      const notes = readNotes(root).filter((n) => !kind || n.kind === kind);
      emit(
        ctxOf(sub),
        notes.length ? notes.map(renderNote).map((l) => `  ${l}`).join('\n') : 'Backlog is empty.',
        notes,
      );
    });

  cmd
    .command('resolve <id>')
    .description('Remove a note from the backlog by #id')
    .action((id: string, _opts, sub: Command) => {
      const root = requireRoot();
      const note = resolveNote(root, Number(id));
      emit(ctxOf(sub), `Resolved ${renderNote(note)}`, note);
    });
}
