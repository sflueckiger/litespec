#!/usr/bin/env bash
# setup/litespec.sh <workspace-dir>
# Initialize the litespec framework into a fresh workspace.
# The litespec CLI itself is expected to be built+linked already (see ensure_litespec).
set -euo pipefail

WS="${1:?usage: litespec.sh <workspace-dir>}"
HARNESS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REPO_DIR="$(cd "$HARNESS_DIR/.." && pwd)"   # the litespec repo root (this eval lives in it)

# Build + link the litespec CLI from this repo once (idempotent).
ensure_litespec() {
  if command -v litespec >/dev/null 2>&1; then return 0; fi
  echo "[litespec] building CLI from $REPO_DIR ..." >&2
  ( cd "$REPO_DIR" && npm install && npm run build && npm link ) >&2
}

ensure_litespec

mkdir -p "$WS"
echo "[litespec] scaffolding + installing commands into $WS" >&2
( cd "$WS" && litespec scaffold ) >&2
litespec install --dir "$WS" >&2

echo "[litespec] workspace ready: $WS" >&2
