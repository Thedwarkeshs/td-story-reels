---
name: elevenlabs-voiceover
description: "Use when generating per-line voiceovers with the ElevenLabs API (with-timestamps) for timed video edits (trim, loudness, caching, cue timing), and when an ElevenLabs Hindi/Hinglish voice-over mispronounces English words, acronyms or rupee numbers: respell in Devanagari, check per line, re-voice only changed lines."
---

# ElevenLabs voiceover

Voice is ElevenLabs only. Key comes from the `ELEVENLABS_API_KEY` environment variable; never put it in a file in the repo.

| Task | Read |
|---|---|
| Per-line VO with timestamps for a timed edit (trim, loudness, caching, cue timing) | `references/elevenlabs-voiceover-pipeline.md` |
| Mispronounced English words, acronyms or rupee numbers in a Hindi or Hinglish VO | `references/elevenlabs-hinglish-pronunciation.md` |

Pronunciation fixes feed back into the pipeline: re-voice only the changed lines. The story build (`engine/story.py`, skill `story-reel`) caches each line, and `tools/whisper_check.py` transcribes the result for a first check.
