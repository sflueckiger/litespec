import fs from 'node:fs';
import path from 'node:path';
import type { Root } from './paths.js';

/**
 * Archive a package once its last child has been moved out of `wip/`.
 *
 * Called after a child work has been archived from `wip/<pkg>/<child>` to
 * `done/<pkg>/<child>`. If `childLocation`'s parent is a package directory
 * (`package.md` present) with no remaining child directories, the package's own
 * files (e.g. `package.md`) are merge-moved into `done/<pkg>/` and the emptied
 * `wip/<pkg>/` is removed.
 *
 * A merge-move is required because `done/<pkg>/` already exists (created when the
 * first child was archived) — a bulk `fs.renameSync` of the directory would fail
 * with ENOTEMPTY. Returns the package's archive path, or `null` when there is
 * nothing to archive (child isn't in a package, or children still remain).
 */
export function archivePackageIfEmptied(root: Root, childLocation: string): string | null {
  const wipParent = path.dirname(childLocation);
  if (wipParent === root.wip) return null; // child isn't inside a package
  if (!fs.existsSync(path.join(wipParent, 'package.md'))) return null;

  const entries = fs.readdirSync(wipParent, { withFileTypes: true });
  if (entries.some((d) => d.isDirectory())) return null; // children still remain

  const pkgTarget = path.join(root.done, path.relative(root.wip, wipParent));
  fs.mkdirSync(pkgTarget, { recursive: true });
  for (const entry of entries) {
    fs.renameSync(path.join(wipParent, entry.name), path.join(pkgTarget, entry.name));
  }
  fs.rmdirSync(wipParent);
  return pkgTarget;
}
