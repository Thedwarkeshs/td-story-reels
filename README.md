# td-story-reels

Make animated Hinglish D2C story reels (Instagram Reels / YouTube Shorts, 1080x1920) with an AI agent: Claude Code, Codex CLI or a Hermes agent on Telegram.

**Pipeline:** idea → Hinglish script → scene plates with **Codex image generation** → `beats/<id>.json` → **ElevenLabs** voice per line → music + SFX mix (-14 LUFS) → **Remotion** render → Whisper listen check → 720p preview.

## One-time setup

```bash
git clone https://github.com/Thedwarkeshs/td-story-reels.git
cd td-story-reels
./install.sh
```

The installer is non-interactive and safe to re-run. It installs ffmpeg, Python deps (venv), Node + the Remotion engine with its headless Chrome, and the Codex CLI. It links the skills into Claude Code, Codex, Hermes and `~/.agents`, creates `.env`, then renders a test frame. `./install.sh --check` only reports what's missing.

You still need to do two things yourself:
1. **ElevenLabs key** in `.env` (`ELEVENLABS_API_KEY=...`). Without it, reels build silent, which is fine for layout drafts.
2. **Codex login** for images: `codex login --device-auth` and open the link on your phone (ChatGPT Plus/Pro). On Hermes, its `image_gen` tool with provider `openai-codex` works too.

Then edit `engine/src/brand.ts` (your handle, store name, comment keyword), drop an optional `brand/avatar.png`, and put a licensed music bed at `music/bed.mp3`.

## Make a reel

Tell your agent: *"Make a story reel about <idea> using skills/story-reel"*. Or by hand:

```bash
# 1. plates (see beats/example.plates.md for prompts)
tools/gen_image.sh sets/2d/ex-godown.png "<style line> <cast line> <scene>" [ref.png]
python3 tools/fit_plate.py sets/2d/ex-godown.png
# 2. silent layout stills, then the full build
NO_VOICE=1 .venv/bin/python engine/story.py example --stills 1,5,12
.venv/bin/python engine/story.py example            # → out/example-2d.mp4
# 3. checks + preview
.venv/bin/python tools/whisper_check.py out/example-mix.wav
tools/preview.sh out/example-2d.mp4                  # → 720p for Telegram
```

## What's inside

| Path | What |
|---|---|
| `skills/story-reel` | The main playbook: script → plates → beats → build → QC → deliver |
| `skills/codex-image-generation` | Codex CLI image gotchas, character consistency, panoramas |
| `skills/elevenlabs-voiceover` | Hinglish voice-over: Devanagari respelling, pronunciation fixes, loudness |
| `skills/reel-qa` | Frame, layout, Whisper and version-compare checks before delivery |
| `skills/sound-effect-sourcing` | Finding, licensing, trimming and placing SFX |
| `skills/video-editing` | Real-footage editing, FFmpeg recipes, Remotion rules (29 topics) |
| `engine/` | Remotion `Story` composition, UI card kit (`cards.tsx`), brand config, `story.py` builder |
| `beats/` | Reel scripts as JSON (`example.json`), field reference in `docs/BEATS.md` |
| `voices.json` | Cast → ElevenLabs Voice Library voices (Hindi), speed and loudness |
| `tools/` | `gen_image.sh`, `fit_plate.py`, `whisper_check.py`, `preview.sh` |
| `sfx/`, `fonts/` | Redistributable sounds (see `sfx/SOURCES.md`) and OFL fonts |
| `docs/HERMES.md` | Running this from a Hermes agent on Telegram |

## Tools this uses

| Tool | Role | Link |
|---|---|---|
| Remotion 4 | React → video renderer | https://www.remotion.dev (licence: free up to 3-person companies) |
| FFmpeg | audio speed-up (rubberband), loudness, previews | https://ffmpeg.org |
| Codex CLI | image generation with a ChatGPT login | https://github.com/openai/codex |
| ElevenLabs | Hinglish TTS (eleven_v4) and SFX generation | https://elevenlabs.io |
| faster-whisper | listen check of the final mix | https://github.com/SYSTRAN/faster-whisper |
| earshot (optional, `--with-earshot`) | audio QC + MIT SFX bank, also an MCP server | https://github.com/Leonxlnx/earshot |
| Claude Code / Codex / Hermes | the agent that drives it | https://docs.claude.com/claude-code · https://github.com/openai/codex · https://github.com/NousResearch/hermes-agent |

## Costs per reel (rough)
About 10-15 Codex images (counts against your ChatGPT plan), about 2,000-3,000 ElevenLabs characters, and a 3-15 minute CPU render. TTS lines are cached, so rebuilds only pay for lines you changed.
