#!/usr/bin/env bash
# One-time setup for td-story-reels. Safe to re-run. Non-interactive (works for Hermes / Codex / CI on a headless VPS).
#   ./install.sh               install everything + link skills + smoke test
#   ./install.sh --check       only report what is missing
#   ./install.sh --with-earshot  also install earshot (audio QC + MIT SFX bank, pulls CPU torch ~1 GB)
#   ./install.sh --no-smoke    skip the test render
#   ./install.sh --no-codex    skip the Codex CLI (Hermes: use the image_gen tool, provider openai-codex)
set -uo pipefail
cd "$(dirname "$0")"; ROOT="$PWD"
CHECK=0; EARSHOT=0; SMOKE=1; CODEX=1
for a in "$@"; do case "$a" in --check) CHECK=1;; --with-earshot) EARSHOT=1;; --no-smoke) SMOKE=0;; --no-codex) CODEX=0;; *) echo "unknown flag $a"; exit 1;; esac; done
ok() { printf '  \033[32mok\033[0m  %s\n' "$*"; }
no() { printf '  \033[31mmissing\033[0m  %s\n' "$*"; MISSING=1; }
step() { printf '\n\033[1m== %s\033[0m\n' "$*"; }
MISSING=0
have() { command -v "$1" >/dev/null 2>&1; }
SUDO=""; [ "$(id -u)" -ne 0 ] && have sudo && SUDO="sudo -n"
OS="$(uname -s)"

step "System packages"
if [ "$CHECK" = 0 ]; then
  if [ "$OS" = Linux ] && have apt-get; then
    export DEBIAN_FRONTEND=noninteractive
    $SUDO apt-get update -qq || echo "  (apt update failed: run as root or give sudo, then re-run)"
    $SUDO apt-get install -y -qq git curl ffmpeg python3 python3-venv python3-pip fonts-noto-color-emoji \
      libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libgbm1 libxrandr2 libxkbcommon0 libxfixes3 libxcomposite1 \
      libxdamage1 libpango-1.0-0 libcairo2 libcups2 >/dev/null || echo "  (some apt packages failed, see the check below)"
    $SUDO apt-get install -y -qq libasound2t64 >/dev/null 2>&1 || $SUDO apt-get install -y -qq libasound2 >/dev/null 2>&1 || true
    if ! have node || [ "$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)" -lt 20 ]; then
      curl -fsSL https://deb.nodesource.com/setup_22.x | $SUDO bash - >/dev/null && $SUDO apt-get install -y -qq nodejs >/dev/null
    fi
  elif [ "$OS" = Darwin ]; then
    have brew || { echo "  Install Homebrew first: https://brew.sh"; exit 1; }
    brew install -q ffmpeg python@3.12 node git || true
  else
    echo "  Unsupported OS: install git, ffmpeg (with rubberband), python3 + venv, node 20+ yourself, then re-run."
  fi
fi
for c in git ffmpeg python3 node npm; do have $c && ok "$c $($c --version 2>&1 | head -1 | cut -c1-60)" || no "$c"; done
have ffmpeg && { FILTERS="$(ffmpeg -hide_banner -filters 2>/dev/null)"; [[ "$FILTERS" == *rubberband* ]] && ok "ffmpeg rubberband filter (voice speed-up)" || no "ffmpeg without rubberband: voices with tempo != 1.0 fail (set tempo 1.0 in voices.json or install a full ffmpeg build)"; }

step "Python venv (.venv)"
if [ "$CHECK" = 0 ]; then
  # uv first (fast, works where python3-venv/ensurepip is missing); installs uv itself if needed
  have uv || [ -x "$HOME/.local/bin/uv" ] || curl -LsSf https://astral.sh/uv/install.sh | sh >/dev/null 2>&1
  UV="$(command -v uv || echo "$HOME/.local/bin/uv")"
  if [ -x "$UV" ]; then
    [ -x .venv/bin/python ] || "$UV" venv -q --python 3.12 .venv
    "$UV" pip install -q --python .venv/bin/python -r requirements.txt
  else
    [ -x .venv/bin/python ] || python3 -m venv .venv
    .venv/bin/python -m pip install -q --upgrade pip && .venv/bin/python -m pip install -q -r requirements.txt
  fi
fi
[ -x .venv/bin/python ] && .venv/bin/python -c "import numpy, scipy, soundfile, pyloudnorm, requests, PIL" 2>/dev/null && ok "numpy scipy soundfile pyloudnorm requests pillow" || no "python deps (.venv)"
[ -x .venv/bin/python ] && .venv/bin/python -c "import faster_whisper" 2>/dev/null && ok "faster-whisper (listen check)" || no "faster-whisper"

step "Remotion engine (engine/node_modules + headless Chrome)"
if [ "$CHECK" = 0 ] && have npm; then
  (cd engine && npm install --no-audit --no-fund --loglevel=error) && \
  (cd engine && node node_modules/@remotion/cli/remotion-cli.js browser ensure >/dev/null 2>&1) || echo "  (engine install failed, see above)"
fi
[ -f engine/node_modules/@remotion/cli/remotion-cli.js ] && ok "remotion $(node -p "require('./engine/node_modules/remotion/package.json').version" 2>/dev/null)" || no "engine/node_modules (run: cd engine && npm install)"

step "Codex CLI (image generation)"
if [ "$CODEX" = 0 ]; then ok "skipped (--no-codex): images via Hermes image_gen"
elif [ "$CHECK" = 0 ] && ! have codex && have npm; then
  npm install -g @openai/codex --loglevel=error 2>/dev/null || { npm install -g --prefix "$HOME/.local" @openai/codex --loglevel=error && echo "  added to ~/.local/bin (put it on PATH)"; }
fi
if [ "$CODEX" = 0 ]; then :
elif have codex; then
  ok "$(codex --version 2>&1 | head -1)"
  codex login status >/dev/null 2>&1 && ok "codex logged in" || no "codex login: run  codex login --device-auth  (ChatGPT account; open the link on your phone). Hermes users can use image_gen with provider openai-codex instead."
else no "codex CLI (npm install -g @openai/codex)"; fi

step "Keys (.env)"
[ -f .env ] || { [ "$CHECK" = 0 ] && cp .env.example .env && chmod 600 .env && echo "  created .env from .env.example"; }
grep -qE '^ELEVENLABS_API_KEY=.+' .env 2>/dev/null || [ -n "${ELEVENLABS_API_KEY:-}" ] && ok "ELEVENLABS_API_KEY" || no "ELEVENLABS_API_KEY in .env (voice). Without it reels build silent."

step "Skills (Claude Code, Codex, Hermes, agents)"
HERMES_SKILLS="${HERMES_HOME:-$HOME/.hermes}/skills"
for target in "$HOME/.claude/skills" "$HOME/.codex/skills" "$HERMES_SKILLS" "$HOME/.agents/skills"; do
  base="$(dirname "$target")"; [ -d "$base" ] || continue
  [ "$CHECK" = 0 ] && mkdir -p "$target"
  for s in skills/*/; do
    n="$(basename "$s")"; dest="$target/$n"
    if [ -e "$dest" ] || [ -L "$dest" ]; then  # never replace someone else's skill of the same name
      case "$(readlink "$dest" 2>/dev/null)" in "$ROOT/skills/"*) ;; *) echo "  skip $dest (another skill with this name is already there)"; continue;; esac
    fi
    [ "$CHECK" = 0 ] && ln -sfn "$ROOT/skills/$n" "$dest"
  done
  [ -L "$target/story-reel" ] && ok "linked into $target" || no "skills not linked into $target"
done

if [ "$EARSHOT" = 1 ] && [ "$CHECK" = 0 ]; then
  step "earshot (optional audio QC, MIT)"
  E="$HOME/.local/share/earshot"
  [ -d "$E" ] || git clone -q https://github.com/Leonxlnx/earshot.git "$E"
  (cd "$E" && python3 -m venv .venv && .venv/bin/python -m pip install -q torch --index-url https://download.pytorch.org/whl/cpu && .venv/bin/python -m pip install -q -e ".[mcp]" && .venv/bin/python -m earshot doctor) \
    && ok "earshot at $E (CLI: $E/.venv/bin/python -m earshot; MCP: ... -m earshot mcp)" || no "earshot"
fi

if [ "$SMOKE" = 1 ] && [ "$CHECK" = 0 ] && [ -f engine/node_modules/@remotion/cli/remotion-cli.js ]; then
  step "Smoke test (silent still of the example reel, placeholders where plates are missing)"
  if NO_VOICE=1 RENDER_CONCURRENCY=1 .venv/bin/python engine/story.py example --stills 2 >/tmp/td-story-smoke.log 2>&1 && [ -s out/qc/example-2d_2s.png ]; then
    ok "rendered out/qc/example-2d_2s.png"
  else no "smoke test failed: see /tmp/td-story-smoke.log"; tail -15 /tmp/td-story-smoke.log; fi
fi

echo
[ "$MISSING" = 0 ] && echo "All set. Next: read skills/story-reel/SKILL.md, or build the example: .venv/bin/python engine/story.py example" \
                   || echo "Some items are missing (above). Fix them and re-run ./install.sh (or ./install.sh --check)."
