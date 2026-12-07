"""Listen check: transcribe the final mix and print it per segment, so you can spot words the voice slurred.
  .venv/bin/python tools/whisper_check.py out/example-mix.wav [--model small] [--gpu]
CPU is fine (int8). Compare against the beats' "say" lines; reword any line Whisper mishears and rebuild."""
import subprocess, sys

import numpy as np
from faster_whisper import WhisperModel

path = sys.argv[1]
size = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else 'small'
model = WhisperModel(size, device='cuda' if '--gpu' in sys.argv else 'cpu', compute_type='float16' if '--gpu' in sys.argv else 'int8')
# decode with ffmpeg: faster-whisper's own PyAV decoder breaks on some installs
audio = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
segs, info = model.transcribe(audio, language='hi', vad_filter=True)
for s in segs:
    print(f'{s.start:6.1f}-{s.end:6.1f}  {s.text.strip()}')
