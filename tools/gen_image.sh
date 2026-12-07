#!/usr/bin/env bash
# One image through Codex CLI image generation (ChatGPT login, no API key).
#   tools/gen_image.sh <out.png> "<prompt>" [reference.png ...]
# Portrait 2:3 by default (fit_plate.py crops it to 1080x1920). Needs `codex login` once (codex login --device-auth on a VPS).
# On Hermes you can use the built-in image_gen tool (provider openai-codex) instead, then run fit_plate.py on the file.
set -euo pipefail
[ $# -ge 2 ] || { sed -n 2,5p "$0"; exit 1; }
OUT="$(realpath -m "$1")"; PROMPT="$2"; shift 2
mkdir -p "$(dirname "$OUT")"
REFS=(); for r in "$@"; do REFS+=(-i "$(realpath "$r")"); done
REFNOTE=""; [ ${#REFS[@]} -gt 0 ] && REFNOTE="Use the attached reference image(s) to keep the same characters, faces, clothes and art style."
WORK="$(mktemp -d)"; trap 'rm -rf "$WORK"' EXIT
BRIEF="Generate exactly ONE image with your image generation tool. Portrait orientation (2:3, e.g. 1024x1536).
${REFNOTE}
Image prompt: ${PROMPT}
Save the final PNG to ${OUT} (overwrite). Use python3, never python. Do not read AGENTS.md, skills or any other file. Do nothing else."
cd "$WORK"
timeout "${GEN_TIMEOUT:-900}" codex exec --skip-git-repo-check --sandbox workspace-write \
  --add-dir "$(dirname "$OUT")" -C "$WORK" -c 'model_reasoning_effort="low"' ${REFS[@]+"${REFS[@]}"} -- "$BRIEF" < /dev/null > "$WORK/codex.log" 2>&1 || true
if [ -s "$OUT" ]; then echo "ok $OUT"; else echo "FAILED: no image at $OUT. Codex log:"; tail -40 "$WORK/codex.log"; exit 1; fi
