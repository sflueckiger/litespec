import path from 'node:path';
import fs from 'node:fs';
import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import { readFrontmatter } from '../core/frontmatter.js';
import { PackageFrontmatter, WorkFrontmatter } from '../core/schemas.js';
import { discover } from '../core/discover.js';
import { emit, ctxOf } from '../core/output.js';

export function registerPackageStatusCommand(program: Command): void {
  program
    .command('package-status <pkg>')
    .description('Show the status of all children in a package')
    .action((pkg: string, _opts: unknown, cmd: Command) => {
      const root = requireRoot();
      const pkgDir = path.join(root.wip, pkg);
      const pkgFile = path.join(pkgDir, 'package.md');
      if (!fs.existsSync(pkgFile)) {
        throw new Error(`No package "${pkg}" in wip/.`);
      }
      const { data: pkgFm } = readFrontmatter(pkgFile, PackageFrontmatter);
      const d = discover(root);
      const pkg_ = d.packages.find((p) => p.fm.id === pkgFm.id);
      if (!pkg_) {
        throw new Error(`Package "${pkg}" not found in wip/.`);
      }
      const children = pkg_.children.map((c) => ({
        id: c.fm.id,
        title: c.fm.title,
        status: c.fm.status,
        order: c.fm.order ?? 0,
      }));

      const table = children
        .map((c) => `  ${String(c.order).padStart(2)}. [${c.status.padEnd(11)}] ${c.id} — ${c.title}`)
        .join('\n');
      const human = `Package: ${pkgFm.id} (${children.length} children)\n${table}`;

      emit(ctxOf(cmd), human, { children });
    });
}
