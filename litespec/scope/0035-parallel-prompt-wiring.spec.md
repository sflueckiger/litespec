---
id: 0035-parallel-prompt-wiring
title: 'Wire parallel waves + coordinator into ls:go --auto <pkg>'
type: feature
status: done
apps:
  - prompts
package: 0029-batch-parallel-execution
order: 6
desc: >-
  Extend ls:go --auto <pkg> to dispatch multi-child waves via the worktree
  engine and invoke the coordinator after each wave instead of running
  sequentially.
---
## Summary
Updated `prompts/ls-go.md` `--auto <pkg>` section: replaced the single-paragraph
sequential dispatch step with the full parallel wave dispatch block. Single-child
waves run inline; multi-child waves call `litespec wave-run`, then `litespec
coordinator-merge`. Agent id comes from `litespec agents detect` (fallback:
`claude`). Halt on worker failures or coordinator halt — always ask before
proceeding. `prompts/ls-next.md` cross-reference note was already in place from
0031 — no change needed.

## Notes
- The cross-reference from ls-next.md was added in 0031 (it read ahead slightly).
  0035 only had to update ls-go.md.
