import path from 'node:path';
import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import { WorkFrontmatter, WorkStatus } from '../core/schemas.js';
import { updateFrontmatter } from '../core/frontmatter.js';
import { discover } from '../core/discover.js';
import { writeScopefile } from '../core/scopefile.js';
import { emit, ctxOf } from '../core/output.js';

export function registerStatusCommand(program: Command): void {
  program
    .command('status <id> [state]')
    .description('Show or set a work\'s status (then reindex)')
    .action((id: string, state: string | undefined, _opts, cmd: Command) => {
      const root = requireRoot();
      const d = discover(root);
      const all = [
        ...d.wip,
        ...d.done,
        ...d.specs,
        ...d.packages.flatMap((p) => p.children),
      ];
      const entry = all.find((w) => w.fm.id === id);
      if (!entry) throw new Error(`No work found with id: ${id}`);

      if (!state) {
        emit(ctxOf(cmd), `${id}: ${entry.fm.status}`, { id, status: entry.fm.status });
        return;
      }

      const parsed = WorkStatus.safeParse(state);
      if (!parsed.success) {
        throw new Error(
          `Invalid status "${state}". Expected one of: ${WorkStatus.options.join(', ')}`,
        );
      }

      // scope specs live as a single file; wip/done works have brief.md.
      const file = entry.layer === 'scope' ? entry.location : path.join(entry.location, 'brief.md');
      updateFrontmatter(file, WorkFrontmatter, (fm) => ({ ...fm, status: parsed.data }));
      writeScopefile(root);

      emit(ctxOf(cmd), `${id}: ${entry.fm.status} -> ${parsed.data}`, {
        id,
        from: entry.fm.status,
        to: parsed.data,
      });
    });
}
