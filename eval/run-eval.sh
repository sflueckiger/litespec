#!/usr/bin/env bash
# run-eval.sh [--trials N] [--model NAME] [--max-turns N] [--frameworks a,b]
#
# Drives Claude Code headless to build the same app with each framework, N times,
# measuring tokens + time, then verifies each build and aggregates a report.
#
# Trials are interleaved across frameworks so API-latency variance is shared fairly.
set -uo pipefail

# This harness lives at <litespec-repo>/eval. Runs + results are written under it.
HARNESS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$HARNESS_DIR"
TASK_DIR="$HARNESS_DIR/task"

# ---- defaults ----
TRIALS=3
MODEL="sonnet"
MAX_TURNS=200
FRAMEWORKS="litespec,openspec"

while [ $# -gt 0 ]; do
  case "$1" in
    --trials) TRIALS="$2"; shift 2;;
    --model) MODEL="$2"; shift 2;;
    --max-turns) MAX_TURNS="$2"; shift 2;;
    --frameworks) FRAMEWORKS="$2"; shift 2;;
    *) echo "unknown arg: $1" >&2; exit 2;;
  esac
done

IFS=',' read -r -a FW_ARR <<< "$FRAMEWORKS"

TS="$(date +%Y%m%d-%H%M%S)"
RUN_DIR="$ROOT_DIR/runs/$TS"
RESULTS_DIR="$ROOT_DIR/results/$TS"
mkdir -p "$RUN_DIR" "$RESULTS_DIR"

echo "=== spec.eval run $TS ===" >&2
echo "frameworks=$FRAMEWORKS trials=$TRIALS model=$MODEL max-turns=$MAX_TURNS" >&2
echo "run dir: $RUN_DIR" >&2

now_ms() { echo $(( $(date +%s%N) / 1000000 )); }

run_trial() {
  local fw="$1" n="$2"
  local tdir="$RUN_DIR/$fw/trial-$n"
  local ws="$tdir/workspace"
  mkdir -p "$ws"
  echo "" >&2
  echo "--- [$fw] trial $n ---" >&2

  # 1. framework setup (NOT counted toward agent token metrics)
  local setup_start setup_end
  setup_start=$(now_ms)
  if ! bash "$HARNESS_DIR/setup/$fw.sh" "$ws" > "$tdir/setup.log" 2>&1; then
    echo "[$fw trial $n] SETUP FAILED (see $tdir/setup.log)" >&2
    echo '{"wall_ms":null,"setup_ms":null,"setup_failed":true}' > "$tdir/meta.json"
    return 0
  fi
  setup_end=$(now_ms)

  # 2. build the app with Claude Code headless (this is the measured session)
  local prompt
  prompt="$(cat "$TASK_DIR/preamble-$fw.md" "$TASK_DIR/app-spec.md")"

  local build_start build_end
  build_start=$(now_ms)
  ( cd "$ws" && claude -p "$prompt" \
      --output-format json \
      --model "$MODEL" \
      --dangerously-skip-permissions \
      --max-turns "$MAX_TURNS" \
      ) > "$tdir/result.json" 2> "$tdir/build.log"
  local claude_rc=$?
  build_end=$(now_ms)
  if [ $claude_rc -ne 0 ]; then
    echo "[$fw trial $n] claude exited $claude_rc (see $tdir/build.log)" >&2
  fi

  # 3. record wall-clock + setup timing
  cat > "$tdir/meta.json" <<EOF
{"wall_ms": $((build_end - build_start)), "setup_ms": $((setup_end - setup_start)), "claude_rc": $claude_rc}
EOF

  # 4. verify the generated app
  node "$HARNESS_DIR/verify/check.mjs" "$ws" "$tdir/verify.json" > "$tdir/verify.summary.txt" 2>&1 || true
  local pass
  pass=$(node -e "try{process.stdout.write(String(require('$tdir/verify.json').buildPass))}catch(e){process.stdout.write('err')}")
  echo "[$fw trial $n] buildPass=$pass" >&2
}

# interleaved: trial 1 for every framework, then trial 2, ...
for (( n=1; n<=TRIALS; n++ )); do
  for fw in "${FW_ARR[@]}"; do
    run_trial "$fw" "$n"
  done
done

echo "" >&2
echo "=== aggregating ===" >&2
node "$HARNESS_DIR/lib/collect.mjs" "$RUN_DIR" "$RESULTS_DIR"
echo "" >&2
echo "Report: $RESULTS_DIR/report.md" >&2
