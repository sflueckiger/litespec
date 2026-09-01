import fs from 'node:fs';
import path from 'node:path';
import type { Command } from 'commander';
import { requireRoot, rel } from '../core/paths.js';
import { findWork } from '../core/discover.js';
import { readFrontmatter, writeFrontmatter } from '../core/frontmatter.js';
import { WorkFrontmatter } from '../core/schemas.js';
import { runGuardrails, type GuardrailRun } from '../core/guardrails.js';
import { writeScopefile } from '../core/scopefile.js';
import { archivePackageIfEmptied } from '../core/archive.js';
import { renderDebrief } from '../core/debrief.js';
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
    .action(async (id: string, opts: { skipGuardrails: boolean }, cmd: Command) => {
      const root = requireRoot();
      const entry = findWork(root, id);
      if (!entry) throw new Error(`No work found with id: ${id}`);
      if (entry.layer !== 'wip') throw new Error(`Work ${id} is not in wip/ (it is ${entry.layer}).`);

      // 1. Guardrails. Keep the run for the debrief; null means it was skipped.
      let run: GuardrailRun | null = null;
      if (!opts.skipGuardrails) {
        run = await runGuardrails(root);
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
      const wipRel = path.relative(root.wip, entry.location); // "<id>" or "<pkg>/<id>"
      const target = path.join(root.done, wipRel);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.renameSync(entry.location, target);

      // 4. If this emptied a package in wip/, archive the package too.
      archivePackageIfEmptied(root, entry.location);

      // 5. Reindex.
      writeScopefile(root);

      // 6. Write the audit debrief into the archived dir.
      const debriefFile = path.join(target, 'debrief.md');
      fs.writeFileSync(
        debriefFile,
        renderDebrief({
          id,
          fm,
          finalisedAt: new Date().toISOString(),
          guardrails: run,
          specPath: rel(root, specFile),
          archivePath: rel(root, target),
        }),
      );

      emit(
        ctxOf(cmd),
        `Done: ${id}\n` +
          `  spec    -> ${rel(root, specFile)}\n` +
          `  archive -> ${rel(root, target)}\n` +
          `  debrief -> ${rel(root, debriefFile)}\n` +
          `Fill in the Summary in the spec, and the Recap + new-coverage in the debrief.`,
        {
          id,
          spec: rel(root, specFile),
          archived: rel(root, target),
          debrief: rel(root, debriefFile),
        },
      );
    });
}
