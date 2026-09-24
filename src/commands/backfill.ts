import fs from 'node:fs';
import path from 'node:path';
import type { Command } from 'commander';
import { requireRoot, rel } from '../core/paths.js';
import { writeFrontmatter } from '../core/frontmatter.js';
import { writeScopefile } from '../core/scopefile.js';
import { emit, ctxOf } from '../core/output.js';

const ID_RE = /^\d{4}-[a-z0-9-]+$/;

const BODY = `## Summary
<!-- backfilled: describe what this feature does and why it exists -->

## Key files
<!-- backfilled: list the load-bearing files for this feature -->
`;

export function registerBackfillCommand(program: Command): void {
  program
    .command('backfill <id>')
    .description('Create a done spec directly (brownfield backfill, no wip/ lifecycle)')
    .requiredOption('--title <title>', 'Work title')
    .requiredOption('--apps <apps>', 'Comma-separated app tags (e.g. cli,prompts)')
    .option('--desc <desc>', 'One-line description', '')
    .option('--type <type>', 'Work type (feature|bug|change)', 'feature')
    .action((id: string, opts: { title: string; apps: string; desc: string; type: string }, cmd: Command) => {
      if (!ID_RE.test(id)) {
        throw new Error(`Invalid id "${id}": must match NNNN-slug (e.g. 0042-my-feature)`);
      }
      const root = requireRoot();
      const specPath = path.join(root.scope, `${id}.spec.md`);
      if (fs.existsSync(specPath)) {
        throw new Error(`Spec already exists: ${rel(root, specPath)}`);
      }
      const apps = opts.apps.split(',').map((a) => a.trim()).filter(Boolean);
      const fm = {
        id,
        title: opts.title,
        type: opts.type,
        status: 'done',
        apps,
        desc: opts.desc,
      };
      writeFrontmatter(specPath, fm, BODY);
      writeScopefile(root);
      const specRel = rel(root, specPath);
      emit(ctxOf(cmd), `Backfilled: ${id}\n  spec -> ${specRel}`, { id, specPath: specRel });
    });
}
