import fs from 'node:fs';
import path from 'node:path';
import type { Command } from 'commander';
import { requireRoot, type Root } from '../core/paths.js';
import { WorkFrontmatter, PackageFrontmatter } from '../core/schemas.js';
import { writeFrontmatter } from '../core/frontmatter.js';
import { discover } from '../core/discover.js';
import { writeScopefile } from '../core/scopefile.js';
import { BRIEF_BODY, IMPACT_BODY, TODO_BODY, packageBody } from '../core/templates.js';
import { emit, ctxOf } from '../core/output.js';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Next zero-padded numeric prefix across all known works/packages/specs. */
function nextId(root: Root, slug: string): string {
  const d = discover(root);
  const ids = [
    ...d.wip.map((w) => w.fm.id),
    ...d.done.map((w) => w.fm.id),
    ...d.specs.map((w) => w.fm.id),
    ...d.packages.flatMap((p) => [p.fm.id, ...p.children.map((c) => c.fm.id)]),
  ];
  const max = ids.reduce((m, id) => {
    const n = parseInt(id.slice(0, 4), 10);
    return Number.isNaN(n) ? m : Math.max(m, n);
  }, 0);
  return `${String(max + 1).padStart(4, '0')}-${slug}`;
}

export function registerNewCommand(program: Command): void {
  const cmd = program.command('new').description('Create a new work or package');

  cmd
    .command('work <name>')
    .description('Create a new work piece (scaffolds brief.md)')
    .option('--title <title>', 'human title (defaults to name)')
    .option('--type <type>', 'feature | bug | change', 'feature')
    .option('--apps <apps>', 'comma-separated apps this work touches', '')
    .option('--package <id>', 'place under an existing package')
    .option('--order <n>', 'order within the package', (v) => parseInt(v, 10))
    .action((name: string, opts, sub: Command) => {
      const root = requireRoot();
      const slug = slugify(name);
      const id = nextId(root, slug);
      const apps = opts.apps.split(',').map((a: string) => a.trim()).filter(Boolean);

      if (opts.package) {
        const pkgFile = path.join(root.wip, opts.package, 'package.md');
        if (!fs.existsSync(pkgFile)) {
          throw new Error(
            `No package "${opts.package}" in wip/. Create it with \`ls new package\` first.`,
          );
        }
      }

      const dir = opts.package
        ? path.join(root.wip, opts.package, id)
        : path.join(root.wip, id);
      if (fs.existsSync(dir)) throw new Error(`Work already exists: ${dir}`);
      fs.mkdirSync(dir, { recursive: true });

      const fm = WorkFrontmatter.parse({
        id,
        title: opts.title ?? name,
        type: opts.type,
        status: 'briefed',
        apps,
        package: opts.package,
        order: opts.order,
        desc: '',
      });
      writeFrontmatter(path.join(dir, 'brief.md'), fm, BRIEF_BODY);
      // impact/todo are intentionally NOT created up front (lazy detail).

      writeScopefile(root);
      emit(ctxOf(sub), `Created work ${id} at ${path.relative(root.dir, dir)}`, {
        id,
        dir: path.relative(root.dir, dir),
      });
    });

  cmd
    .command('package <name>')
    .description('Create a new package (a group of sibling works)')
    .option('--title <title>', 'human title (defaults to name)')
    .action((name: string, opts, sub: Command) => {
      const root = requireRoot();
      const slug = slugify(name);
      const id = nextId(root, slug);
      const dir = path.join(root.wip, id);
      if (fs.existsSync(dir)) throw new Error(`Package already exists: ${dir}`);
      fs.mkdirSync(dir, { recursive: true });

      const fm = PackageFrontmatter.parse({ id, title: opts.title ?? name, desc: '' });
      writeFrontmatter(path.join(dir, 'package.md'), fm, packageBody());

      writeScopefile(root);
      emit(ctxOf(sub), `Created package ${id} at ${path.relative(root.dir, dir)}`, {
        id,
        dir: path.relative(root.dir, dir),
      });
    });
}

// re-exported so `new work --package` can reference impact/todo templates elsewhere
export { IMPACT_BODY, TODO_BODY };
