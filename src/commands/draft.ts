import fs from 'node:fs';
import path from 'node:path';
import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import { findWork } from '../core/discover.js';
import { IMPACT_BODY, TODO_BODY } from '../core/templates.js';
import { emit, ctxOf } from '../core/output.js';

const TEMPLATES: Record<string, string> = {
  impact: IMPACT_BODY,
  todo: TODO_BODY,
};

export function registerDraftCommand(program: Command): void {
  program
    .command('draft <id> <artifact>')
    .description('Stamp a work artifact from template (artifact: impact | todo)')
    .action((id: string, artifact: string, _opts, cmd: Command) => {
      const root = requireRoot();
      const template = TEMPLATES[artifact];
      if (!template) {
        throw new Error(`Unknown artifact "${artifact}". Expected: impact | todo`);
      }
      const entry = findWork(root, id);
      if (!entry) throw new Error(`No work found with id: ${id}`);
      if (entry.layer !== 'wip') throw new Error(`Work ${id} is not in wip/ (it is ${entry.layer}).`);

      const file = path.join(entry.location, `${artifact}.md`);
      if (fs.existsSync(file)) {
        emit(ctxOf(cmd), `${artifact}.md already exists for ${id}`, { file, created: false });
        return;
      }
      fs.writeFileSync(file, template);
      emit(ctxOf(cmd), `Drafted ${path.relative(root.dir, file)}`, {
        file: path.relative(root.dir, file),
        created: true,
      });
    });
}
