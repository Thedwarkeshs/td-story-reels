# td-story-reels: agent guide

You are in a repo that makes animated Hinglish D2C story reels (1080x1920 MP4).

1. Setup: `./install.sh` once (`./install.sh --check` to see what is missing). If anything is missing, tell the user the exact fix the script printed.
2. To make a reel, follow `skills/story-reel/SKILL.md` step by step. To copy a reference reel from a link, with an approval at each gate, use `skills/replicate-reel/SKILL.md`. Beat fields: `docs/BEATS.md`. Example: `beats/example.json`.
3. Images: Codex image generation only (`tools/gen_image.sh`, or the Hermes `image_gen` tool with provider openai-codex), then `tools/fit_plate.py`.
4. Voice: ElevenLabs via `engine/story.py` (key in `.env`). Build: `.venv/bin/python engine/story.py <id>`.
5. Long jobs (render, many images) run detached with a done-marker; poll the file, don't block a chat turn.
6. Deliver `tools/preview.sh` output (720p, fits Telegram's 50 MB). Never post or schedule anything without the user's go.
7. Never commit `.env`, `out/`, `sets/`, `brand/`, `music/` or voice caches (already git-ignored).

Other skills in `skills/`: codex-image-generation, elevenlabs-voiceover, reel-qa, sound-effect-sourcing, video-editing.
