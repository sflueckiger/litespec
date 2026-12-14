#!/usr/bin/env bash
# setup/openspec.sh <workspace-dir>
# Initialize the OpenSpec framework into a fresh workspace.
set -euo pipefail

WS="${1:?usage: openspec.sh <workspace-dir>}"

# Install the openspec CLI once (idempotent).
ensure_openspec() {
  if command -v openspec >/dev/null 2>&1; then return 0; fi
  echo "[openspec] installing CLI globally..." >&2
  npm i -g openspec >&2
}

ensure_openspec

mkdir -p "$WS"
echo "[openspec] initializing into $WS" >&2
# Non-interactive: Claude Code tooling, project-scoped skills, static welcome.
( cd "$WS" && openspec init --tools claude --scope project --no-animation --no-copilot-cloud ) >&2

echo "[openspec] workspace ready: $WS" >&2
