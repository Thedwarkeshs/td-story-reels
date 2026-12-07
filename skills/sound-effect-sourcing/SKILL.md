---
name: sound-effect-sourcing
description: "Use when a reel needs a specific sound effect (order ping, money counter, cha-ching, coins, vine boom, record scratch) or a generated one. Find it, trim to the hit, check it, file it with its source, and place cues sparingly."
---

# Sound effect sourcing

Use only sounds you are allowed to use: the repo bank, CC0/licensed libraries, or generated ones. Record the source and licence of every file. Copyrighted 'famous' sounds ripped from YouTube or meme sites can get a reel muted or taken down.

1. **Check the repo bank first**: `sfx/` (whoosh, pop, cash, ding, stamp, record scratch, buzz, tick, and so on).
2. **Free licensed libraries**: CC0 sounds from freesound.org (filter licence = Creative Commons 0), Pixabay sound effects, or the earshot bank (`earshot sfx list`, `earshot sfx render <id> --out sfx/<name>.wav`, MIT). Download only files whose licence allows use in your videos, and write the licence in `sfx/SOURCES.md`.
3. **Generate it** (step 7) when no licensed file fits.
4. **Find the hit.** Downloaded SFX often have 1-3 s of silence first. RMS per 0.1 s:
   `ffmpeg -i x.wav -af "asetnsamples=4800,astats=metadata=1:reset=1,ametadata=print:key=lavfi.astats.Overall.RMS_level" -f null - 2>&1 | grep -oP 'RMS_level=\K\S+'` (4800 samples at 48 kHz).
   Trim from the onset, keep 1-2 s, fade the tail:
   `ffmpeg -ss <onset> -t 1.3 -i x.wav -af "afade=t=out:st=0.9:d=0.4,loudnorm=I=-16" -ar 48000 <name>.wav`.
5. **Check for speech** with faster-whisper (decode to 16 kHz mono wav, pass a numpy float32 array; see reel-qa). "Thank you for watching" on non-speech audio is a Whisper hallucination and means the file is clean.
6. **File it**: wav into `sfx/`, one line in a `SOURCES.md` there (source URL or id, licence, trim), and a per-cue gain in the beat file.
7. **Generated fallback**: ElevenLabs `POST /v1/sound-generation` (`text`, `duration_seconds`, `prompt_influence`), key from the `ELEVENLABS_API_KEY` environment variable. Some prompts ("drums", "finger snaps", "dark cinematic") can be rejected by content policy; rephrase ("relaxed instrumental electronic" passed).

## Placing cues
- Three families, one job each: whooshes = movement, textures (clicks, pops, UI) = things appearing, risers and hits = anticipation and payoff. Pass order: whooshes, textures, risers/hits.
- Build a cue sheet from the beat file first. No cue without a visible event (within 2 frames). About 1 cue per 2.5 s at most. One riser, into the biggest beat only. Put the whoosh peak on the fastest frame.
- Music: one bed, one key, events on words (riser into the line, hit on the key number or brand). One near-silent dip on the biggest line. Keep the bed about -22 dB under the voice in pauses.
- Agents cannot hear. A human must listen to the final mix; say what was measured (loudness, peaks) and what was not.
