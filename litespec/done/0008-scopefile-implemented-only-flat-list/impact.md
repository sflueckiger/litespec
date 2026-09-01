## How
Rewrite the renderer in `src/core/scopefile.ts` to emit ONE flat, id-sorted list
of implemented items only. Reuse the existing `buildPackageGroups` for package
completeness; add the manifest location so packages can link.

- `PackageGroup`: add `location?: string` (the package.md dir). Set it in
  `buildPackageGroups` when seeding from `listPackageManifests` / `d.packages`
  (undefined for the defensive fallback).
- New `renderScopefile(root, d)`:
  - Build entries with a numeric-ish sort key = `fm.id`:
    - each `d.specs` without `package` → **work** entry (link: spec file);
    - each `d.specs` with `package` → **child** entry, annotated `part of <pkg>`
      (link: spec file);
    - each `buildPackageGroups` group with `done >= 1` → **package** entry:
      `📦`, marked `partial implementation` if `done < total` else `complete`
      (link: `location`/package.md if present).
  - Sort all entries by `fm.id` ascending; render each as a single `- …` line.
  - Header note unchanged intent ("index of implemented work; traverse first").
  - **Remove** the In-flight and Archived sections entirely.
- Line format (one helper `entryLine`): `- **<id>** <title> — <desc> <suffix> (<link>)`
  where suffix is ``— _partial implementation_`` / ``— _complete_`` /
  ``— _part of <pkg-id>_`` / empty.

## How not
- Do NOT show in-flight (wip) works or `n/m` progress — implemented-only.
- Do NOT keep the Implemented/In-flight/Packages section split — one flat list.
- Do NOT list a package with zero finished children (nothing implemented yet).
- Do NOT nest/indent children — flat with a `part of <pkg>` annotation (ids interleave).
- Do NOT change `discover()` or `buildPackageGroups`'s grouping logic (only add `location`).

## Files to touch
- `src/core/scopefile.ts` — add `location` to `PackageGroup`; rewrite `renderScopefile`.
- `test/core/scopefile.test.ts` — update expectations to the flat implemented-only model.

## Conventions followed
- cli/Structure: change stays in `core/scopefile.ts`; no command/discover changes.
- cli/Patterns: no new deps; frontmatter-only; reuse `linkTo`/`buildPackageGroups`.
- cli/Testing: vitest temp-dir test asserting flat list, package `partial/complete`
  marker, `part of` annotation, and that nothing in-flight appears (per doc/testing.md).
- architecture: scopefile stays GENERATED from frontmatter; now strictly the
  "what's implemented" index (live state is /ls:pulse's job).
