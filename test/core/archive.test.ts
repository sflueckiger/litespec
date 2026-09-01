import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rootFor } from '../../src/core/paths.js';
import { archivePackageIfEmptied } from '../../src/core/archive.js';
import type { Root } from '../../src/core/paths.js';

let tmp: string;
let root: Root;

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-archive-'));
  root = rootFor(tmp);
  fs.mkdirSync(root.wip, { recursive: true });
  fs.mkdirSync(root.done, { recursive: true });
});

afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('archivePackageIfEmptied', () => {
  it('merge-moves the package into an existing done/<pkg>/ (the ENOTEMPTY regression)', () => {
    // child1 already archived to done/<pkg>/, child2 just moved out of wip/<pkg>/.
    const doneChild1 = path.join(root.done, '0003-pkg', '0004-child1');
    fs.mkdirSync(doneChild1, { recursive: true });
    fs.writeFileSync(path.join(doneChild1, 'brief.md'), 'child1');
    const wipPkg = path.join(root.wip, '0003-pkg');
    fs.mkdirSync(wipPkg, { recursive: true });
    fs.writeFileSync(path.join(wipPkg, 'package.md'), 'pkg');

    const result = archivePackageIfEmptied(root, path.join(wipPkg, '0005-child2'));

    const pkgTarget = path.join(root.done, '0003-pkg');
    expect(result).toBe(pkgTarget);
    expect(fs.existsSync(path.join(pkgTarget, 'package.md'))).toBe(true);
    expect(fs.existsSync(doneChild1)).toBe(true); // preserved
    expect(fs.existsSync(wipPkg)).toBe(false); // emptied wip dir removed
  });

  it('returns null and moves nothing for a non-package (top-level) work', () => {
    const wipWork = path.join(root.wip, '0001-solo');
    fs.mkdirSync(wipWork, { recursive: true });

    const result = archivePackageIfEmptied(root, path.join(wipWork, 'brief.md'));

    expect(result).toBeNull();
    expect(fs.readdirSync(root.done)).toHaveLength(0);
  });

  it('returns null and leaves wip/<pkg> untouched when children remain', () => {
    const wipPkg = path.join(root.wip, '0003-pkg');
    fs.mkdirSync(path.join(wipPkg, '0006-child'), { recursive: true });
    fs.writeFileSync(path.join(wipPkg, 'package.md'), 'pkg');

    const result = archivePackageIfEmptied(root, path.join(wipPkg, '0005-child2'));

    expect(result).toBeNull();
    expect(fs.existsSync(path.join(wipPkg, 'package.md'))).toBe(true);
    expect(fs.existsSync(path.join(wipPkg, '0006-child'))).toBe(true);
  });
});
