import fs from 'node:fs';
import { parse } from 'yaml';
import { z } from 'zod';
import type { Root } from './paths.js';

export const Config = z.object({
  guardrails: z
    .object({
      // Each flag means BOTH: run these tests in :check/:done AND require the
      // work to add tests of this kind that cover it (enforced in :go/:check).
      unit: z.boolean().default(false),
      e2e: z.boolean().default(false),
      api: z.boolean().default(false),
      block_on_fail: z.boolean().default(true),
    })
    .default({}),
  commands: z
    .object({
      unit: z.string().default(''),
      e2e: z.string().default(''),
      api: z.string().default(''),
    })
    .default({}),
  apps: z.array(z.string()).default([]),
  // The repo's target agent id(s) — which AI litespec is optimised for. Default
  // preserves today's single-Claude behaviour when the key is absent. Validation
  // that each id is a *known* agent is deferred to the registry (0022/0023); the
  // schema stays permissive here so config isn't a second source of agent truth.
  agents: z.array(z.string()).default(['claude']),
});
export type Config = z.infer<typeof Config>;

export function readConfig(root: Root): Config {
  const raw = fs.readFileSync(root.config, 'utf8');
  return Config.parse(parse(raw) ?? {});
}
