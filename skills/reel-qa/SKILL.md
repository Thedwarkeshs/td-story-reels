---
name: reel-qa
description: "Use before sending any rendered reel or video for review, or when an edit looks wrong (clipping, joins, pauses, outlines, sync). Frame-by-frame checks with numbers, on-screen graphics checks across a batch, and version-vs-version comparison."
---

# Reel QA

| Task | Read |
|---|---|
| Any rendered reel before it goes out; "edit looks wrong" (freezes, jumps, sync, edges, captions, audio) | `references/reel-frame-qa.md` |
| On-screen graphics at element level, whole batch (placement, alignment, sizing, fonts) | `references/reel-layout-stills-qa.md` |
| Two versions side by side (vNN vs vMM), before calling a re-edit final | `references/reel-version-compare.md` |

Usually run frame QA first, then layout stills on a batch, then version compare on re-edits.

Helpers in this repo: `tools/whisper_check.py` (transcript vs script), `tools/preview.sh` (720p copy for Telegram, which caps bot uploads at 50 MB; check the file size before sending).

Rule: say what was measured and what was not. Numbers and sampled frames find faults (freezes, late cuts, clipped text, loudness). They do not measure taste, playback feel or sound, so never call a render "good" on their strength; ask a human to watch it.
