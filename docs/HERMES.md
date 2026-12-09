# Using td-story-reels from Hermes (Telegram)

## Paste this to your Hermes agent once

> Set up the story reel studio: `git clone https://github.com/Thedwarkeshs/td-story-reels.git ~/td-story-reels && cd ~/td-story-reels && ./install.sh --no-codex`. Run it detached and write a done marker (`setsid nohup ./install.sh > install.log 2>&1 && touch install.done &`), poll until it finishes, then send me the last 30 lines of install.log. If it says `codex login` is missing, run `codex login --device-auth` and send me the link and code. If `ELEVENLABS_API_KEY` is missing, ask me for it and write it into `~/td-story-reels/.env` (never echo it back). From now on, for any story reel request, cd into ~/td-story-reels and follow skills/story-reel/SKILL.md.

## Then ask for reels like this

> Make a story reel: "first RTO parcel came back". Script first, send it to me for OK. Then plates, then a silent stills check, then the voiced build. Send me the 720p preview and the Whisper listen-check notes.

## Notes for Hermes
- Install with `./install.sh --no-codex` (Hermes makes images with its own `image_gen` tool, so the Codex CLI isn't needed).
- Hermes' taint guard blocks file writes for the rest of a session once it reads outside content (a GitHub page, an Instagram link). Split the work: session A fetches the reference (download, transcript, scene list) and writes notes; then `/new` and session B builds from the local files with no web fetch. Keep a `HANDOVER.md` updated after each step so a `/new` never loses progress.
- ElevenLabs: put the key in the repo `.env` from a terminal (never in chat). Free-plan keys can't use the Voice Library voices in `voices.json` (402): use default voices, and upgrade before posting client reels (the free plan is non-commercial).
- Hermes in Docker: run the installer inside the container (as root works, apt needs no sudo). Give the container at least 4 GB RAM; set `RENDER_CONCURRENCY=1` on small boxes.
- Skills are linked into `${HERMES_HOME:-~/.hermes}/skills`. If your Hermes uses `skills.external_dirs`, add `~/td-story-reels/skills` there instead.
- Images: either the `image_gen` tool (provider `openai-codex`, gpt-image on the ChatGPT plan) or `tools/gen_image.sh` (Codex CLI). Save plates into `sets/2d/` and run `tools/fit_plate.py`.
- Telegram caps bot uploads at 50 MB: always send `tools/preview.sh` output, keep the full file on the server or your drive.
- Renders take minutes: start them detached, reply "rendering, ~N min", and send the file when the done marker appears.
