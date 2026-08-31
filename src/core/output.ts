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

/** Read the global --json flag off commander's option store. */
export function ctxOf(cmd: { optsWithGlobals: () => Record<string, unknown> }): Ctx {
  return { json: Boolean(cmd.optsWithGlobals().json) };
}
