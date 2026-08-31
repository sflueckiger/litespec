import fs from 'node:fs';
import path from 'node:path';
import type { Command } from 'commander';
import { requireRoot } from '../core/paths.js';
import { findWork } from '../core/discover.js';
import { readFrontmatter, writeFrontmatter } from '../core/frontmatter.js';
import { WorkFrontmatter } from '../core/schemas.js';
import { runGuardrails } from '../core/guardrails.js';
import { writeScopefile } from '../core/scopefile.js';
import { emit, ctxOf } from '../core/output.js';

const SPEC_BODY = `## Summary
<!-- what was actually implemented (the result) -->

## Notes
<!-- anything worth knowing for future work touching this area -->
`;

export function registerDoneCommand(program: Command): void {
  program
    .command('done <id>')
    .description('Finalise a work: run guardrails, promote spec to scope/, archive to done/, reindex')
    .option('--skip-guardrails', 'skip the guardrail run (use with care)', false)
    .action((id: string, opts: { skipGuardrails: boolean }, cmd: Command) => {
      const root = requireRoot();
      const entry = findWork(root, id);
      if (!entry) throw new Error(`No work found with id: ${id}`);
      if (entry.layer !== 'wip') throw new Error(`Work ${id} is not in wip/ (it is ${entry.layer}).`);

      // 1. Guardrails.
      if (!opts.skipGuardrails) {
        const run = runGuardrails(root);
        if (run.blocked) {
          throw new Error(
            `Guardrails failed and block_on_fail is on. Fix them or re-run with --skip-guardrails.`,
          );
        }
      }

      // 2. Promote the spec into scope/ (frontmatter from brief, status done).
      const brief = path.join(entry.location, 'brief.md');
      const { data: fm } = readFrontmatter(brief, WorkFrontmatter);
      fs.mkdirSync(root.scope, { recursive: true });
      const specFile = path.join(root.scope, `${id}.spec.md`);
      writeFrontmatter(specFile, { ...fm, status: 'done' }, SPEC_BODY);

      // 3. Archive the working docs to done/, preserving package structure.
      const rel = path.relative(root.wip, entry.location); // "<id>" or "<pkg>/<id>"
      const target = path.join(root.done, rel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.renameSync(entry.location, target);

      // 4. If this emptied a package in wip/, archive the package too.
      const wipParent = path.dirname(entry.location);
      if (wipParent !== root.wip && fs.existsSync(path.join(wipParent, 'package.md'))) {
        const remainingChildren = fs
          .readdirSync(wipParent, { withFileTypes: true })
          .some((d) => d.isDirectory());
        if (!remainingChildren) {
          const pkgTarget = path.join(root.done, path.relative(root.wip, wipParent));
          fs.mkdirSync(path.dirname(pkgTarget), { recursive: true });
          fs.renameSync(wipParent, pkgTarget);
        }
      }

      // 5. Reindex.
      writeScopefile(root);

      emit(
        ctxOf(cmd),
        `Done: ${id}\n` +
          `  spec    -> ${path.relative(root.dir, specFile)}\n` +
          `  archive -> ${path.relative(root.dir, target)}\n` +
          `Fill in the Summary in the spec file.`,
        {
          id,
          spec: path.relative(root.dir, specFile),
          archived: path.relative(root.dir, target),
        },
      );
    });
}
