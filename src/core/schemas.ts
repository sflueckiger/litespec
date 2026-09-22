import { z } from 'zod';

/**
 * The canonical work lifecycle. Matches the `:next` flow:
 *   (none) -> briefed -> designed -> checked -> implemented -> done
 * `ideating` covers a work created during ideation before a brief is written.
 * `done` is terminal and also means "archived" (lives in done/).
 */
export const WorkStatus = z.enum([
  'ideating',
  'briefed',
  'designed',
  'checked',
  'implemented',
  'done',
]);
export type WorkStatus = z.infer<typeof WorkStatus>;

export const WorkType = z.enum(['feature', 'bug', 'change']);
export type WorkType = z.infer<typeof WorkType>;

/** Frontmatter carried by every work (and, once done, its promoted spec). */
export const WorkFrontmatter = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  type: WorkType.default('feature'),
  status: WorkStatus.default('briefed'),
  apps: z.array(z.string()).default([]),
  package: z.string().optional(),
  order: z.number().int().optional(),
  deps: z.array(z.string()).optional(),
  desc: z.string().default(''),
  covers: z.array(z.number().int()).optional(), // backlog note #ids this work was created to cover
});
export type WorkFrontmatter = z.infer<typeof WorkFrontmatter>;

/** Frontmatter for a package (a group of sibling works). */
export const PackageFrontmatter = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  desc: z.string().default(''),
});
export type PackageFrontmatter = z.infer<typeof PackageFrontmatter>;

/** The directory (under the project root) that holds all litespec data. */
export const LITESPEC_DIR = 'litespec';

/** The set of directories litespec manages, inside LITESPEC_DIR. */
export const DIRS = {
  doc: 'doc',
  wip: 'wip',
  scope: 'scope',
  done: 'done',
} as const;

export const CONFIG_FILE = 'litespec.yaml';
export const SCOPEFILE = 'scopefile.md';
