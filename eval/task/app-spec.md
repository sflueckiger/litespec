# Build task: `todo` — a Node.js CLI todo manager

Build a small but complete command-line todo manager in **Node.js** (ESM, runs on Node 24,
**no external runtime dependencies** — standard library only; a dev-only test runner is fine).

## Functional requirements

The CLI is invoked as `node todo.js <command> [args]` and supports exactly these commands:

- `add <text>` — add a new todo with the given text. Prints the created item's id.
- `list` — print all todos, one per line, each showing its id, a `[ ]` / `[x]` done marker,
  and its text. Completed and open items are both shown.
- `done <id>` — mark the todo with that id as completed. Error if the id does not exist.
- `rm <id>` — delete the todo with that id. Error if the id does not exist.

## Behavioural requirements

- Todos persist to a JSON file between invocations. The path defaults to `todos.json` in the
  current working directory and can be overridden with the `TODO_FILE` environment variable.
- Ids are stable, unique, and assigned automatically (e.g. incrementing integers).
- Unknown commands, missing arguments, and invalid/nonexistent ids print a clear error message
  to stderr and exit with a non-zero status code. Successful commands exit with status 0.
- The persistence file is created automatically on first write if it does not exist.

## Quality requirements

- Ship an automated **test suite** runnable with `npm test` that covers add, list, done, rm,
  persistence across invocations, and the error cases. Prefer the built-in `node:test` runner
  so no dependencies are required.
- Provide a `package.json` with `"type": "module"`, a `"test"` script, and (if used) any
  dev-only dependencies.
- Keep the implementation clear and small. Do not add features beyond this spec.

## Definition of done

- `npm install` succeeds (even with no deps) and `npm test` passes.
- `node todo.js add "buy milk"` then `node todo.js list` shows the item.
- All work is implemented; the app actually runs and the tests are green.
