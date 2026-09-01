## Agent tasks
- [x] `src/core/schemas.ts`: add `covers: z.array(z.number().int()).optional()` to
      `WorkFrontmatter`.
- [x] `src/commands/new.ts`: import `readNotes`, `resolveNote` from
      `../core/notes.js`; add `.option('--covers <ids>', ...)` to the `work`
      subcommand.
- [x] `src/commands/new.ts`: parse `opts.covers` to a number array; if non-empty,
      validate every id exists via `readNotes(root)` and throw
      `No note(s) found: <ids>` before any filesystem write.
- [x] `src/commands/new.ts`: pass `covers: covers.length ? covers : undefined` into
      `WorkFrontmatter.parse({...})`; after `writeScopefile(root)`, resolve each id
      (`covers.map((id) => resolveNote(root, id))`).
- [x] `src/commands/new.ts`: extend `emit(...)` — human line appends
      `\n  resolved notes: #a, #b` when any; JSON payload gains `covers`.
- [x] `prompts/ls-work.md`: in step 3 (and note it applies to the package flow), add
      that a work promoted from / covering open notes should pass `--covers <ids>`
      (identified from `litespec note list`) so those notes resolve immediately —
      replacing the manual `/ls:pulse --resolve` for the promote case.
- [x] Add `test/cli/new-covers.test.ts` (vitest, temp root via `runCli`): (1) seed 2
      notes, `new work X --covers <id1>` → that note gone from `readNotes`, the other
      remains, and the work's `brief.md` frontmatter has `covers: [id1]`; (2) no
      `--covers` → no `covers` key and notes untouched; (3) `--covers <missing>` →
      rejects with "No note(s) found" and creates no work dir.
- [x] `npm run build` (dist is what the `litespec` CLI runs), then `npm test` — both
      green.

## Human tasks
- [ ] _none — behaviour asserted by the vitest suite; the prompt edit is validated by
      review. (Optional: dogfood `--covers` on a real promoted note.)_
