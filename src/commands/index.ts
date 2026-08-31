import path from 'node:path';
import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import { writeScopefile } from '../core/scopefile.js';
import { discover } from '../core/discover.js';
import { SCOPEFILE } from '../core/schemas.js';
import { emit, ctxOf } from '../core/output.js';

export function registerIndexCommand(program: Command): void {
  program
    .command('index')
    .description('Regenerate scope/scopefile.md from frontmatter')
    .action((_opts, cmd: Command) => {
      const root = requireRoot();
      writeScopefile(root);
      const d = discover(root);
      emit(
        ctxOf(cmd),
        `Regenerated ${path.join('scope', SCOPEFILE)} ` +
          `(${d.specs.length} spec(s), ${d.wip.length + d.packages.reduce((n, p) => n + p.children.length, 0)} in flight, ${d.done.length} archived)`,
        {
          scopefile: path.join(root.scope, SCOPEFILE),
          counts: {
            specs: d.specs.length,
            wip: d.wip.length,
            packages: d.packages.length,
            done: d.done.length,
          },
        },
      );
    });
}
