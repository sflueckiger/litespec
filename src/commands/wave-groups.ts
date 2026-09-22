import path from 'node:path';
import fs from 'node:fs';
import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import { readFrontmatter } from '../core/frontmatter.js';
import { PackageFrontmatter } from '../core/schemas.js';
import { discover } from '../core/discover.js';
import { waveGroups } from '../core/wave-groups.js';
import { emit, ctxOf } from '../core/output.js';

export function registerWaveGroupsCommand(program: Command): void {
  program
    .command('wave-groups <pkg>')
    .description('List the parallel execution waves for a package (topological order)')
    .action((pkg: string, _opts: unknown, cmd: Command) => {
      const root = requireRoot();
      const pkgDir = path.join(root.wip, pkg);
      const pkgFile = path.join(pkgDir, 'package.md');
      if (!fs.existsSync(pkgFile)) {
        throw new Error(`No package "${pkg}" in wip/. Run \`litespec new package\` first.`);
      }
      const { data: pkgFm } = readFrontmatter(pkgFile, PackageFrontmatter);
      const d = discover(root);
      const pkg_ = d.packages.find((p) => p.fm.id === pkgFm.id);
      if (!pkg_) {
        throw new Error(`Package "${pkg}" not found in wip/.`);
      }
      const waves = waveGroups(pkg_.children);
      emit(
        ctxOf(cmd),
        waves.map((w, i) => `Wave ${i}: ${w.join(', ')}`).join('\n') || 'No waves.',
        { waves },
      );
    });
}
