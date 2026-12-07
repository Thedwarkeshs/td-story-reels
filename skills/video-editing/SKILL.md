---
name: video-editing
description: Edit and structure real footage and build programmatic video. Use for "edit video", "cut this footage", raw recording to short-form, FFmpeg cuts/concat/proxy/silence or scene detection, reframing 16:9 to 9:16, overlays/subtitles/lower thirds, loudness, and any Remotion (React video) work (compositions, captions, transitions, audio, charts, 3D, Lottie, fonts, trimming). The story reel build itself is the `story-reel` skill.
---

# video-editing

Edit real footage fast; do not generate whole videos. Pipeline: raw capture, then Claude (transcript, edit decision list), then FFmpeg (deterministic cuts), then Remotion (overlays, motion graphics, templates), then ElevenLabs and Codex image generation (only for missing assets), then human polish.

## Which flow

| Need | Read |
|---|---|
| Cut/structure footage, FFmpeg recipes, reframing, silence/scene detection | `references/video-editing.md` |
| Any Remotion code | `references/remotion-video-creation.md` (index), then `references/remotion-rules/<topic>.md`; sample code in `assets/` |
| Build a story reel from a script | skill `story-reel` (build + render: `engine/story.py`) |
| Images and plates | skill `codex-image-generation` |
| Voiceover | skill `elevenlabs-voiceover` |
| SFX and music placement | skill `sound-effect-sourcing` |
| QA before delivery | skill `reel-qa` |

## Rules
1. Edit, do not generate. Structure (transcript, edit list) before style.
2. A human does the final grade and polish. The agent's job is the rough cut, captions and storyboard; do not present an agent render as a "final" edit.
3. FFmpeg is the backbone; keep every version, never overwrite raw footage.
4. A repeated overlay or template becomes a Remotion component.
5. Reuse existing visuals and clips before generating new ones. New images come from Codex image generation only.
6. Voice is ElevenLabs only; keep SFX sparse. Mask any real client brand in app screens.
7. 9:16 at 1080x1920 for Reels and Shorts; normalise audio (`loudnorm=I=-16`) before handoff. For Telegram delivery make a 720p copy with `tools/preview.sh` (bots cap uploads at 50 MB).
8. In repos synced through a cloud drive, `node_modules/.bin` entries can be broken stubs; run `node node_modules/<pkg>/bin/...` directly.
9. **Review gates.** Get the reviewer's OK at each stage before moving on: A-roll cut, then a single plan (captions, storyboard, sound plan, B-roll, all generated assets), then render V1, then music and SFX, then final. Record each approval in the reviewer's own words. Never cut informative content or wording just to hit a length; defaults 1.05x speed, pause gap 0.30 s.

## Planning learnings
- Name the scene types in the plan (caption, caption + small UI, half panel, full panel, key word behind head, chapter/step device, stat card, progressive list) so the planner picks by name; reuse one chapter/step device for every numbered point.
- A "style" changes palette, type, entry animation and overlay vocabulary, never the caption lane or the no-cut-wording rule.
- Keep body density up: our measured floor is about 30 visual events per minute for a Hinglish reel. Sparse, slow edits read as unfinished.
- Revision loop: numbered fixes after draft 1, diff the project file after any hand edit, then sound (only after picture lock).
- Easing: cubic-out on every pop, slide and zoom; word pop = opacity 0 to 1 plus blur 10 to 0, rise 10-20 px over 6-8 frames at 30 fps. Posterize at 10 fps on the card layer only, 3-frame word flash, 5-frame burst: optional hook beats on their own clips, never on informative wording or a face.
- Constant slow push-in on cutaways, scale 1.00 to about 1.06 per beat.
- Measure a grade before judging it (skin tones roughly 102-166 luma, hands p95 under about 172, saturation 0.26-0.37, crushed blacks 4-8%). Apply vignettes after layout; captions need a dark outline of at least 6 px.

## B-roll rules
Hard cut in and out (0 transition frames). Start 0.1 s BEFORE the noun is spoken, never after, using the exact spoken second from the caption chunks, not a word index. Moving footage only (turn a still into a clip first, no digital push). 1.5-2.4 s in a vertical reel. Shows exactly the thing named, used once. Same grade as the A-roll. Voice never gaps. Check the render's cut timings against the caption chunks; do not call a render done on frame sampling alone.

## Iteration protocol
1. Never start with a full-length render on a guess. First agree a 15-20 s test sequence plus a still storyboard, one element type at a time (captions, then one cutaway, then one motion graphic), and get the reviewer's yes on each.
2. Keep a numbered list of what was approved and what was rejected, and re-read it before every build; do not touch an approved element.
3. After two rejections of the same element, stop and ask what exactly is wrong (offer timestamps or a short list); do not render another variant.
4. Rulers, linters, comparisons and sampled frames find faults (late cuts, dissolves, frozen clips, caption over face). They do not measure taste, playback feel or sound. Say what was measured and what was not.
5. Another agent's self-reported numbers are not evidence: re-measure, and look at a full-size frame of every clip yourself before use.
6. One render at a time; say how many renders the thread has used.
7. If the reviewer's message is ambiguous ("add those things"), ask one specific question before building.
