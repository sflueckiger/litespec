import fs from 'node:fs';
import path from 'node:path';
import type { Command } from 'commander';
import { rootFor } from '../core/paths.js';
import { CONFIG_FILE, DIRS } from '../core/schemas.js';
import {
  CONFIG_YAML,
  ARCHITECTURE_MD,
  TESTING_MD,
  conventionsMd,
} from '../core/templates.js';
import { writeScopefile } from '../core/scopefile.js';
import { emit, ctxOf } from '../core/output.js';

function writeIfMissing(file: string, content: string, created: string[]): void {
  if (fs.existsSync(file)) return;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
  created.push(file);
}

export function registerScaffoldCommand(program: Command): void {
  program
    .command('scaffold [dir]')
    .description('Create the litespec directory structure and config')
    .option('--apps <apps>', 'comma-separated app names for conventions', '')
    .action((dir: string | undefined, opts: { apps: string }, cmd: Command) => {
      const root = rootFor(dir ?? process.cwd());
      const created: string[] = [];

      // Layer directories.
      for (const d of Object.values(DIRS)) {
        fs.mkdirSync(path.join(root.dir, d), { recursive: true });
      }

      // Config + root marker.
      writeIfMissing(root.config, CONFIG_YAML, created);

      // doc/ skeleton.
      writeIfMissing(path.join(root.doc, 'architecture.md'), ARCHITECTURE_MD, created);
      writeIfMissing(path.join(root.doc, 'testing.md'), TESTING_MD, created);

      const apps = opts.apps.split(',').map((a) => a.trim()).filter(Boolean);
      for (const app of [...apps, 'shared']) {
        writeIfMissing(
          path.join(root.doc, 'conventions', app, 'conventions.md'),
          conventionsMd(app),
          created,
        );
      }

      // Generated index.
      writeScopefile(root);

      emit(
        ctxOf(cmd),
        `Scaffolded litespec in ${root.dir}\n` +
          (created.length
            ? `Created:\n${created.map((f) => `  ${path.relative(root.dir, f)}`).join('\n')}`
            : 'Nothing to create (already scaffolded).'),
        { root: root.dir, created: created.map((f) => path.relative(root.dir, f)) },
      );
    });
}

export { CONFIG_FILE };
