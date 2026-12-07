# Reel frame QA

Run all checks, fix, re-run, then send. Report findings as a table: problem, cause, fix.

1. **Freezes**: per-frame mean abs diff in the subject area; 6 or more consecutive frames below 0.15 = freeze. Causes seen: source fps differs from output fps (25 vs 30), last-frame holds in gaps.
2. **Jumps**: diff spikes above 6x the median. Expected only at deliberate cuts; anything else = misaligned clips or size changes. Align subjects across clips.
3. **Sync**: each clip's duration vs its audio (within +-0.05 s); select frames by time, not by index.
4. **Edges**: zoom 2x on hair, fingers, shoulders at 3+ timestamps. Purple fringe = wrong screen colour in unmix; green specks = keep the largest alpha component; grey bands = stray matte.
5. **Clipping**: hands or arms touching the frame edge in the raw clip: rebuild the start frame with margin.
6. **Captions**: timed from word timings; inside the safe zone (not under Instagram's bottom ~20%); never covering the face.
7. **Layout**: head clears the card; floor line not through the face; text hook visible for at least 3 s.
8. **Audio**: voice intelligible at the chosen speed; music ducked; no SFX clipping (`alimiter`).

The freeze/jump check is a ~20-line OpenCV loop over the output mp4.

## Extra checks
9. **Voice vs captions**: transcribe the voice with faster-whisper (`tools/whisper_check.py`). Old PyAV builds fail on mp3 paths (`metadata_errors` TypeError): decode to 16 kHz mono wav with ffmpeg and pass a numpy float32 array to `transcribe`. On non-speech audio Whisper hallucinates "Thank you for watching"; that means no speech.
10. **Card fit**: every number inside its card or column at full size; full cards end above the caption line (y about 1380, caption at 1440).
11. **Loudness**: `ffmpeg -i out.mp4 -af ebur128 -f null -` gives integrated about -16 LUFS.
12. Known and accepted: a caption line at y=1440 can cross a character's chin on avatar-style beats as long as the mouth stays clear.
