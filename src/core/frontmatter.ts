import fs from 'node:fs';
import matter from 'gray-matter';
import { z } from 'zod';

export interface Parsed<T> {
  data: T;
  body: string;
}

/** Read a markdown file and parse+validate its frontmatter against `schema`. */
export function readFrontmatter<S extends z.ZodTypeAny>(
  file: string,
  schema: S,
): Parsed<z.infer<S>> {
  const raw = fs.readFileSync(file, 'utf8');
  const { data, content } = matter(raw);
  const result = schema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid frontmatter in ${file}: ${issues}`);
  }
  return { data: result.data, body: content };
}

/** Drop undefined-valued keys: js-yaml (via gray-matter) can't dump `undefined`. */
function pruneUndefined(obj: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, v]) => v !== undefined),
  );
}

/** Write a markdown file with the given frontmatter object and body. */
export function writeFrontmatter(file: string, data: unknown, body: string): void {
  const out = matter.stringify(body, pruneUndefined(data as object));
  fs.writeFileSync(file, out);
}

/** Update just the frontmatter of an existing file, keeping its body. */
export function updateFrontmatter<S extends z.ZodTypeAny>(
  file: string,
  schema: S,
  mutate: (data: z.infer<S>) => z.infer<S>,
): z.infer<S> {
  const { data, body } = readFrontmatter(file, schema);
  const next = mutate(data);
  writeFrontmatter(file, next, body);
  return next;
}
