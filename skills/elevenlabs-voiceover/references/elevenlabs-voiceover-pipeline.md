# ElevenLabs voiceover pipeline gotchas

Context: voicing a script beat by beat through `/v1/text-to-speech/{voice}/with-timestamps` (PCM output), joining the beats into one VO track and timing captions, overlays and SFX to the word timings.

## Problem
These four bugs all look fine in a single clip. They only show up once the full video is rendered and reviewed:
1. **Long pauses (0.7-0.9 s) between lines.** The alignment's end time for the last character (the full stop) runs into the trailing silence, so trimming each beat to "last word end + pad" keeps that silence.
2. **VO 6-8 dB too quiet.** Loudness-normalising to -16 LUFS and then scaling the whole track down to keep rare peaks under -1 dBFS left it at -22..-24 LUFS. Every music and SFX level tuned against -16 was then off.
3. **Cues and numbers out of sync after a re-voice.** Cues placed by hand in seconds drift whenever the read changes. Cues placed on a word ("door") land on top of that word and mask it.
4. **Credits spent again on every tweak.** Each pacing or trim change re-requested every line.

## Solution
- **Trim by energy, not alignment.** Use a 10 ms moving average of |audio|, find the first and last sample above -40 dBFS, then pad about 0.04 s before and 0.08 s after. Clamp the word times into the trimmed window.
- **Limit peaks, don't scale the whole track.** Normalise to the target LUFS, then apply a soft peak limiter (gain dip from min(1, ceil/|a|), with a max-filter and smoothing). Never multiply the whole VO by ceil/peak. Verify with `ffmpeg -af ebur128=peak=true` on vo.wav, not only the final mix (the render's master loudnorm hides the problem).
- **Pace with explicit gaps.** Insert about 0.38 s of silence after each line, about 0.6 s before the turn to the brand and before the CTA. Measure the real gaps with `silencedetect=noise=-40dB:d=0.2`.
- **Cache each line's request.** Key it on sha1(voice_id + request JSON) and store the response JSON next to the project. Then pacing and trim changes cost nothing.
- **Pin cues to words.** Let an overlay or SFX `at` be seconds or a word of the line: `"Eleven"` = when the word starts (numbers appear as they're spoken), `"door>"` = just after the word ends (SFX sit in the pause). These survive a re-voice.
- **Other API facts:**
  - Voice Library voices work by `voice_id` without adding them to the account, so the slot limit doesn't apply.
  - `previous_text` / `next_text` keep the read consistent across separately generated lines.
  - Respell words in the TTS input only (lexicon), keeping each respelling a single word so the alignment still maps 1:1 to the script words.

## Example
```python
def speech_edges(a, sr, quiet=10 ** (-40 / 20)):
    env = uniform_filter1d(np.abs(a), int(0.01 * sr))
    on = np.flatnonzero(env > quiet)
    return (on[0] / sr, on[-1] / sr) if len(on) else (0.0, len(a) / sr)

e0, e1 = speech_edges(audio, SR)
audio = audio[int(max(0, e0 - 0.04) * SR):int(min(len(audio) / SR, e1 + 0.08) * SR)]
...
vo = pyloudnorm.normalize.loudness(vo, meter.integrated_loudness(vo), -16.0)
vo = soft_limit(vo, ceil=0.89)   # NOT: vo *= 0.89 / abs(vo).max()
```

## Verify the voice
Run faster-whisper over vo.wav and diff it against the script for each beat (`tools/whisper_check.py`). Number formatting ("Rs. 400") and a respelled brand name are fine. For any beat that still looks wrong, re-transcribe that beat alone (`condition_on_previous_text=False`) before blaming the TTS. A long-context Whisper pass invented a whole phrase that wasn't in the audio.

## When to use
- Wiring ElevenLabs (or any TTS with character alignment) into a timed video or captions pipeline.
- Voiceover sounds too quiet in the mix, or pauses feel too long after switching TTS engine.
- Captions, overlays or SFX drift or mask words after a re-voice.
