---
name: story-reel
description: Use when making an animated D2C story reel (Hinglish, 9:16, illustrated scene plates, speech bubbles, UI cards, voice-over, ~45-90 s) with the td-story-reels repo - from idea or reference reel to script, Codex-generated plates, beats JSON, ElevenLabs voice, Remotion render, QC and a Telegram-sized preview. Works in Claude Code, Codex CLI and Hermes.
---

# Story reel

Read `docs/PLAYBOOK.md` first (what makes these reels work: hook, script, visuals, voice, process). One reel = one `beats/<id>.json` + its plates in `sets/2d/` + `engine/story.py <id>`. The repo root is the working folder (`cd` into it first). Field reference: `docs/BEATS.md`. Worked example: `beats/example.json` + `beats/example.plates.md`.

## 0. Before you start
- Setup done? `./install.sh --check` prints what is missing. Voice needs `ELEVENLABS_API_KEY` in `.env`; plates need `codex login` (or Hermes `image_gen` with provider openai-codex).
- Edit `engine/src/brand.ts` once: handle, store name, city, comment keyword, freebie. Optional avatar at `brand/avatar.png`.
- Put one licensed music bed at `music/bed.mp3` (or set `"music"` per reel). No music = no bed, the reel still renders.

## 1. Story and script
- Format that works: a relatable first-time founder moment (first order, first bad review, first payout, first ad that worked), 6-15 beats, one emotional turn, one lesson, end card with a comment keyword.
- Copying a reference reel: follow it beat for beat with your own cast and numbers; never reuse its art or voice. Transcribe it with `tools/whisper_check.py <reference.mp4> --model medium` (small mishears words) and mark unsure words `[?]` for a human.
- Write Hinglish in Roman script for on-screen text (`chip`, `bubble`, `pill`), and the spoken line in `say` in Devanagari with English words in Latin (`मेरी website का पहला दिन`). This is what makes ElevenLabs pronounce Hinglish well.
- Numbers on screen are typeset by the engine (cards, chips). Never ask the image model to draw text or numbers.
- Fact-check every outside claim (fees, platform rules, laws) on a primary page and reword what you cannot verify.
- Length: aim 60-75 s, hard cap 90 s. Builds come out ~10% longer than the script estimate.
- Get the reviewer's OK on the script before spending on art or voice.

## 2. Plates (Codex image)
- Plates are whole illustrated scenes with the characters in them, 1080x1920, **no text**. List them first (see `beats/example.plates.md`): one shared style line + one cast line, reused word for word in every prompt.
- New recurring character: make a character sheet first (`tools/gen_image.sh sets/2d/_ref/<name>-sheet.png "<style> character sheet of <cast line>, front and 3/4 view, plain background"`), then pass it with every plate as a reference image so faces stay the same.
- Generate: `tools/gen_image.sh sets/2d/<plate>.png "<style line> <cast line> <subject>" [ref.png ...]`, then `python3 tools/fit_plate.py sets/2d/<plate>.png` (`--y 0.3` keeps more of the top).
- On Hermes: the `image_gen` tool works too; save the file under `sets/2d/` and run `fit_plate.py`.
- Look at every plate before using it: wrong number of people, a second phone, stray text, extra fingers, a character on the wrong side of the frame. Regenerate the bad ones; each costs one image.
- Keep the left/right placement of each character consistent across plates; bubbles point at screen positions.
- Plates you don't have yet render as grey "art pending" placeholders, so you can build timing first.
- Motion (optional, paid): turn each approved plate into a 5 s image-to-video clip (e.g. Kling 2.5 at 720p, start frame = the plate, static camera, prompt the one action: walking, lifting, tapping the phone, steam rising) and save it as `sets/2d/<plate>.mp4`. The engine plays it instead of the png. Check each clip for morphing faces, extra limbs and props that change. Only after the stills are approved.

## 3. Beats file
- Copy `beats/example.json` to `beats/<id>.json` (id = short slug or number). One beat per script row.
- `who` picks the voice (`voices.json` key or its one-letter code). `cam` sets the camera move; `focus` is the point of interest in plate pixels.
- Bubble `x`/`y` = where the tail tip points on screen (after the camera move). Check them on stills, not by guessing.
- Add `"sfx"` sparingly: a pop per bubble, a ding per notification, one whoosh per scene change. Every name must exist as `sfx/<name>.wav`.

## 4. Draft, stills, voice, render
1. Silent layout pass (free): leave the key out or run `--no-render` first, then `--stills` to see frames:
   `.venv/bin/python engine/story.py <id> --stills 1,5,12,20` → `out/qc/`. Look at every still: bubble on the right face, text inside the frame, no card covering a face.
2. Full build with voice: `.venv/bin/python engine/story.py <id>` → `out/<id>-2d.mp4` and a loudness line (target -14 LUFS, true peak ≤ -1 dBTP).
3. TTS is cached in `voice/cache/`: rebuilding with unchanged lines costs nothing; changed lines are billed again.
4. Long jobs (render ~3-15 min on a VPS): run detached and poll a done marker, e.g. `setsid nohup .venv/bin/python engine/story.py <id> > out/<id>.log 2>&1 && touch out/<id>.done &`. Small VPS: `RENDER_CONCURRENCY=1`. Render one reel at a time.

## 5. QC before anyone sees it
- `tools/whisper_check.py out/<id>-mix.wav`: read the transcript against the `say` lines. A word Whisper mishears is a word viewers mishear: respell it in Devanagari, spell acronyms letter by letter with spaces (`आर टी ओ`), or reword. A line that sounds rushed: `"tempo": 1.0` on that beat.
- Stills at every beat (`--stills`) + watch the full mp4 once at 1x. Check: plate matches the line, speaker's mouth/pose sensible, no stray props, end card readable, the last word is not cut.
- Say what you measured (loudness, Whisper, stills) and what you did not (taste, timing feel). Never call a reel "good" from the checks alone.

## 6. Deliver
- `tools/preview.sh out/<id>-2d.mp4` → `out/<id>-2d-720p.mp4` for Telegram (bots cap uploads at 50 MB). Send the preview plus the list of words Whisper misheard as listen checks.
- Write the caption separately (hook line, 2-3 lines of story, the comment keyword, 3-5 hashtags). Keep "story is dramatised" type disclaimers in the caption, not on screen.
- Never post or schedule without the owner's go.

## Rules that came from real reviews
- One reel first, get the OK, then the rest; at most 4 reels building at once (RAM).
- After two rejections of the same element, stop and ask exactly what is wrong instead of rendering another variant.
- Keep every version (`out/` names carry the id; copy to `-v01`, `-v02` before rebuilding).
- Cost guard per reel: about 10-15 Codex images, about 3,000 ElevenLabs characters.

Related skills: `codex-image-generation`, `elevenlabs-voiceover`, `reel-qa`, `sound-effect-sourcing`, `video-editing` (real footage, FFmpeg, other Remotion work).
