import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { z } from 'zod';
import { readFrontmatter, writeFrontmatter, updateFrontmatter } from '../../src/core/frontmatter.js';

const Schema = z.object({
  id: z.string(),
  count: z.number().default(0),
  tag: z.string().optional(),
});

let tmp: string;
let file: string;

beforeEach(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'litespec-fm-'));
  file = path.join(tmp, 'doc.md');
});

afterEach(() => {
  fs.rmSync(tmp, { recursive: true, force: true });
});

describe('frontmatter', () => {
  it('round-trips data and body', () => {
    writeFrontmatter(file, { id: 'a', count: 3 }, 'hello body');
    const { data, body } = readFrontmatter(file, Schema);
    expect(data).toMatchObject({ id: 'a', count: 3 });
    expect(body.trim()).toBe('hello body');
  });

  it('prunes undefined values (yaml cannot dump them)', () => {
    writeFrontmatter(file, { id: 'a', count: 0, tag: undefined }, 'body');
    const raw = fs.readFileSync(file, 'utf8');
    expect(raw).not.toContain('tag');
    // still parses
    expect(readFrontmatter(file, Schema).data.id).toBe('a');
  });

  it('applies schema defaults on read', () => {
    writeFrontmatter(file, { id: 'a' }, 'body');
    expect(readFrontmatter(file, Schema).data.count).toBe(0);
  });

  it('throws on invalid frontmatter', () => {
    writeFrontmatter(file, { count: 'not-a-number' }, 'body');
    expect(() => readFrontmatter(file, Schema)).toThrow(/Invalid frontmatter/);
  });

  it('updateFrontmatter mutates and keeps the body', () => {
    writeFrontmatter(file, { id: 'a', count: 1 }, 'keep me');
    updateFrontmatter(file, Schema, (d) => ({ ...d, count: 5 }));
    const { data, body } = readFrontmatter(file, Schema);
    expect(data.count).toBe(5);
    expect(body.trim()).toBe('keep me');
  });
});
