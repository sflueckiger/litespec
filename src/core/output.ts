/** Dual output: JSON for agents, pretty text for humans. One call site. */
export interface Ctx {
  json: boolean;
}

export function emit(ctx: Ctx, human: string, data: unknown): void {
  if (ctx.json) {
    process.stdout.write(JSON.stringify(data, null, 2) + '\n');
  } else if (human) {
    process.stdout.write(human + '\n');
  }
}

/**
 * Read the global --json flag. It's a simple position-independent boolean, so we
 * read argv directly — commander only recognises a parent option *before* the
 * subcommand, but agents naturally put --json at the end.
 */
export function ctxOf(_cmd?: unknown): Ctx {
  return { json: process.argv.includes('--json') };
}
