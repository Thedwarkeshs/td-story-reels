"""Listen check: transcribe the final mix and print it per segment, so you can spot words the voice slurred.
  .venv/bin/python tools/whisper_check.py out/example-mix.wav [--model small]
CPU is fine (int8). Compare against the beats' "say" lines; reword any line Whisper mishears and rebuild."""
import sys
from faster_whisper import WhisperModel

path = sys.argv[1]
size = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else 'small'
model = WhisperModel(size, device='auto', compute_type='int8')
segs, info = model.transcribe(path, language='hi', vad_filter=True)
for s in segs:
    print(f'{s.start:6.1f}-{s.end:6.1f}  {s.text.strip()}')
