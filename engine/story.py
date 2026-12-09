"""Story reel builder: beats/<id>.json -> ElevenLabs voice per beat -> music + SFX mix -> out/<id>-<style>.timeline.json -> Remotion `Story` -> out/<id>-<style>.mp4

Usage (from the repo root, with the repo venv):
  .venv/bin/python engine/story.py example                 # build + render
  .venv/bin/python engine/story.py example --no-render     # timing + audio only, prints missing plates
  .venv/bin/python engine/story.py example --stills 2,9,30 # QC stills at those seconds (no full render)
Beat fields: docs/BEATS.md. No ELEVENLABS_API_KEY -> silent draft (beats keep their text timing), handy for layout checks.
"""
import base64, hashlib, json, os, re, subprocess, sys
from pathlib import Path

import numpy as np, pyloudnorm, requests, soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from scipy.signal import resample_poly

ROOT = Path(__file__).resolve().parent.parent
FPS, SR, TTS_SR = 30, 48000, 24000
CLI = ROOT / 'engine/node_modules/@remotion/cli/remotion-cli.js'
SFX_DB = {'pop': -6, 'tick': -8, 'stamp': -2, 'buzz': -2, 'typing': -4, 'ding': 0, 'whoosh': -12, 'cash': -6, 'ghanti': -4}  # per-sound trim (ponytail: knobs)
MUSIC_LUFS = -27.0  # music bed under the voice (voices sit at -15/-16 LUFS)
VOICE_LUFS = -16.0
VO_IN = 0.25  # s after the beat starts (bubble pops at 0.08)


def env_key(name: str) -> str | None:
    if os.environ.get(name):
        return os.environ[name]
    f = ROOT / '.env'
    m = f.exists() and re.search(rf'^{name}=(.+)$', f.read_text(), re.M)
    return m[1].strip().strip('\'"') if m and m[1].strip() else None


KEY = None if os.environ.get('NO_VOICE') else env_key('ELEVENLABS_API_KEY')  # NO_VOICE=1 -> silent draft
VOICES = json.loads((ROOT / 'voices.json').read_text())
untag = lambda s: re.sub(r'\[[^\]]*\]\s*', '', s)


def speaker(who: str) -> str:
    """beat 'who' -> voices.json key (full key, or a one-letter code from voices.json 'codes')."""
    k = VOICES.get('codes', {}).get(who, who)
    assert k in VOICES, f'who={who!r}: add it to voices.json (or to its "codes")'
    return k


def tts(who: str, text: str, prev: str, nxt: str, tempo: float | None) -> np.ndarray:
    """ElevenLabs TTS at 24 kHz mono, cached in voice/cache (same text + voice = no re-bill)."""
    v = VOICES[who]
    body = {'text': text, 'model_id': VOICES['model'], 'voice_settings': v.get('settings', {}), 'seed': 7, 'previous_text': prev, 'next_text': nxt}
    cache = ROOT / 'voice/cache' / (hashlib.sha1(json.dumps([v['voice_id'], body], sort_keys=True).encode()).hexdigest()[:16] + '.wav')
    if not cache.exists():
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{v['voice_id']}/with-timestamps?output_format=pcm_{TTS_SR}"
        r = requests.post(url, headers={'xi-api-key': KEY}, json=body, timeout=120)
        if r.status_code == 400 and 'previous_text' in r.text:  # some models refuse request stitching
            body.pop('previous_text'); body.pop('next_text')
            r = requests.post(url, headers={'xi-api-key': KEY}, json=body, timeout=120)
        if r.status_code == 404:
            sys.exit(f'{who}: voice {v["voice_id"]} not found. Add it to your ElevenLabs account from the Voice Library (or pick another voice) and update voices.json.')
        r.raise_for_status()
        cache.parent.mkdir(parents=True, exist_ok=True)
        sf.write(cache, np.frombuffer(base64.b64decode(r.json()['audio_base64']), '<i2').astype(np.float32) / 32768, TTS_SR)
    a = sf.read(cache, dtype='float32')[0]
    tempo = tempo or v.get('tempo', 1.0)  # eleven_v4 ignores settings.speed -> rubberband time-stretch after the fact
    if tempo != 1.0:
        a = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(TTS_SR), '-ac', '1', '-i', '-', '-af', f'rubberband=tempo={tempo}:pitchq=quality',
                                          '-f', 'f32le', '-'], input=a.astype('<f4').tobytes(), capture_output=True, check=True).stdout, '<f4').copy()
    return a


def clean(a: np.ndarray, sr: int, who: str) -> np.ndarray:
    """Trim to the audible edges (+40 ms), loudness per character. No clipping here: the limiter handles peaks."""
    env = np.convolve(np.abs(a), np.ones(sr // 100) / (sr // 100), 'same')
    on = np.flatnonzero(env > 10 ** (-40 / 20))
    if len(on):
        a = a[max(0, on[0] - sr // 25): on[-1] + sr // 25]
    return pyloudnorm.normalize.loudness(a, pyloudnorm.Meter(sr).integrated_loudness(a), VOICES[who].get('lufs', VOICE_LUFS))


def voice(b: dict, prev: str, nxt: str) -> np.ndarray | None:
    """The beat's line at 48 kHz mono, or None (no line / no API key)."""
    if b.get('audio'):  # pre-recorded line (your own voice, a clone, a recording): same loudness chain
        a, sr = sf.read(ROOT / b['audio'], dtype='float32'); a = a.mean(1) if a.ndim > 1 else a
        return resample_poly(clean(a, sr, speaker(b['who'])), SR, sr).astype(np.float32)
    if not b.get('say') or not KEY:
        return None
    who = speaker(b['who'])
    a = tts(who, b['say'], untag(prev), untag(nxt), b.get('tempo'))
    return resample_poly(clean(a, TTS_SR, who), 2, 1).astype(np.float32)


def words(b: dict) -> int:
    """Words a viewer has to read in this beat (brackets and emoji don't count)."""
    s = ' '.join(str(x) for x in [b.get('chip', ''), b.get('pill', ''), b.get('bubble', {}).get('text', ''), b.get('words', ''), b.get('review', '')])
    return len([w for w in re.sub(r'[\[\]]', '', s).split() if re.search(r'\w', w)])


def dur(b: dict) -> float:
    return round(b.get('dur', max(2.0, 1.5 + 0.25 * words(b)) + b.get('hold', 0)), 2)


def sfx_load(name: str) -> np.ndarray | None:
    p = ROOT / f'sfx/{name}.wav'
    if not p.exists():
        print(f'  ! sfx/{name}.wav missing: skipped (see skills/sound-effect-sourcing)'); return None
    a, sr = sf.read(p, dtype='float32'); a = a.mean(1) if a.ndim > 1 else a
    if sr != SR: a = resample_poly(a, SR, sr).astype(np.float32)
    a[:96] *= np.linspace(0, 1, 96)  # no onset click
    on = np.flatnonzero(np.abs(a) > np.abs(a).max() * 10 ** (-50 / 20)); a = a[:on[-1] + 1]
    n = min(480, len(a)); a[-n:] *= np.linspace(1, 0, n)
    L = pyloudnorm.Meter(SR, block_size=0.1).integrated_loudness(np.stack([np.pad(a, (0, 4800))] * 2, 1))
    return a * 10 ** ((-20 - L + SFX_DB.get(name, 0)) / 20)


def limit(x: np.ndarray, ceiling_db=-1.5, hold=0.02) -> np.ndarray:
    """Limiter on 4x-oversampled (true) peaks; gain only goes down."""
    tp = np.abs(resample_poly(x, 4, 1, axis=0))[:len(x) * 4].reshape(len(x), 4, -1).max((1, 2))
    g = np.minimum(1.0, 10 ** (ceiling_db / 20) / np.maximum(tp, 1e-9))
    n = int(hold * SR)
    return x * uniform_filter1d(minimum_filter1d(g, 2 * n + 1), n)[:, None]


def mix(music: Path | None, total: float, events: list, vo: list, loop: bool, gains: list) -> np.ndarray:
    n = int(total * SR)
    if music and music.exists():
        raw = subprocess.run(['ffmpeg', '-v', 'error', *(['-stream_loop', '-1', '-t', str(total)] if loop else []), '-i', str(music), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        m = np.frombuffer(raw, np.float32).reshape(-1, 2).copy()
        m = np.pad(m, ((0, max(0, n - len(m))), (0, 0)))[:n]
        m *= 10 ** ((MUSIC_LUFS - pyloudnorm.Meter(SR).integrated_loudness(m)) / 20)
    else:
        print(f'  ! music {music} missing: no bed (put a licensed track in music/ and set "music" in the beats file)')
        m = np.zeros((n, 2), np.float32)
    duck = np.ones(n, np.float32)
    fx = np.zeros(n, np.float32)
    for name, at in events:
        a = sfx_load(name)
        if a is None: continue
        st = int(at * SR); a = a[:n - st]
        fx[st:st + len(a)] += a
        if name in ('ding', 'cash'):  # bed dips 4 dB under hero sounds
            duck[st:st + len(a)] = np.minimum(duck[st:st + len(a)], 10 ** (-4 / 20))
    duck = uniform_filter1d(duck, int(0.08 * SR))
    if gains:  # per-beat "music_db": bed drops/dips for a beat, 0.25 s ramps
        g = np.ones(n, np.float32)
        for st, d, db in gains: g[int(st * SR):int((st + d) * SR)] = 10 ** (db / 20)
        duck *= uniform_filter1d(g, int(0.25 * SR))
    f = int(1.2 * SR); m[-f:] *= np.linspace(1, 0, f)[:, None]  # music fades over the last 1.2 s
    for at, a in vo:
        st = int(at * SR); a = a[:n - st]
        fx[st:st + len(a)] += a
    out = m * duck[:, None] + fx[:, None]
    L = pyloudnorm.Meter(SR).integrated_loudness(out)
    if np.isfinite(L):
        out *= 10 ** ((-14 - L) / 20)
    return limit(out)


def plates(spec: dict) -> list:
    return sorted({p for b in spec['beats'] for p in (b['plate'], b['cam'].get('left'), b['cam'].get('right')) if p and p not in ('split', 'end')})


def timeline(rid: str, style: str):
    spec = json.loads((ROOT / f'beats/{rid}.json').read_text())
    t, beats, events, vo = 0.0, [], [], []
    B = spec['beats']
    for i, b in enumerate(B):
        a = voice(b, B[i - 1].get('say', '') if i else '', B[i + 1].get('say', '') if i + 1 < len(B) else '')
        d = dur(b)
        if a is not None:
            vi, vt = spec.get('vo_in', VO_IN), spec.get('vo_tail', 0.45)
            vo.append((t + vi, a)); d = round(max(d, vi + len(a) / SR + vt), 2)
        for k, s in enumerate(b.get('sfx', [])):
            name, _, at = s.partition('@')
            events.append((name, t + (float(at) if at else 0.12 + 0.2 * k)))
        beats.append({**{k: v for k, v in b.items() if k not in ('sfx', 'hold', 'dur', 'say', 'audio', 'tempo')}, 'start': round(t, 3), 'dur': d})
        t += d
    have = [p for p in plates(spec) if (ROOT / f'sets/{style}/{p}.png').exists()]
    clips = {p: clip_dur(ROOT / f'sets/{style}/{p}.mp4') for p in plates(spec) if (ROOT / f'sets/{style}/{p}.mp4').exists()}
    tl = {'id': rid, 'style': style, 'duration': round(t, 3), 'beats': beats, 'have': have, 'clips': clips, 'audio': f'out/{rid}-mix.wav', 'avatar': (ROOT / 'brand/avatar.png').exists()}
    return tl, events, spec, vo


def clip_dur(f: Path) -> float:
    """Seconds of an image-to-video plate clip (sets/<style>/<plate>.mp4)."""
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(f)]).decode().strip())


def run(cmd: list, props: Path):
    conc = os.environ.get('RENDER_CONCURRENCY', '2')  # 1 on a small VPS
    subprocess.run(['node', str(CLI), *cmd, f'--props={props}', f'--public-dir={ROOT}', '--log=error', f'--concurrency={conc}'], cwd=ROOT, check=True)


def free_gb() -> float:
    m = Path('/proc/meminfo').exists() and re.search(r'MemAvailable:\s+(\d+)', Path('/proc/meminfo').read_text())
    return int(m[1]) / 1e6 if m else 99.0


if __name__ == '__main__':
    args = sys.argv[1:]
    if not args or args[0].startswith('-'):
        sys.exit(__doc__)
    rid = args[0]
    styles = [s for s in ('2d', '3d') if s in args] or ['2d']
    stills = [float(x) for x in args[args.index('--stills') + 1].split(',')] if '--stills' in args else []
    if not KEY:
        print('! ELEVENLABS_API_KEY not set (.env): silent draft, no voice')
    (ROOT / 'out').mkdir(exist_ok=True)
    for style in styles:
        tl, events, spec, vo = timeline(rid, style)
        if style == styles[0]:
            music = ROOT / spec['music'] if spec.get('music') else None
            sf.write(ROOT / tl['audio'], mix(music, tl['duration'], events, vo, spec.get('music_loop', False),
                                             [(b['start'], b['dur'], b['music_db']) for b in tl['beats'] if 'music_db' in b]), SR, subtype='PCM_24')
        props = ROOT / f'out/{rid}-{style}.timeline.json'
        props.write_text(json.dumps(tl, ensure_ascii=False))
        P = plates(spec)
        print(f'{rid} {style}: {len(tl["beats"])} beats, {tl["duration"]} s, plates {len(tl["have"])}/{len(P)}, missing {sorted(set(P) - set(tl["have"]))}')
        print('  starts:', ' '.join(f'{b["start"]:.1f}' for b in tl['beats']))
        if '--no-render' in args:
            continue
        assert free_gb() >= 2, f'only {free_gb():.1f} GB RAM free: wait or set RENDER_CONCURRENCY=1'
        for s in stills:
            run(['still', 'engine/src/index.ts', 'Story', str(ROOT / f'out/qc/{rid}-{style}_{s:g}s.png'), f'--frame={round(s * FPS)}'], props)
        if stills:
            continue
        mp4 = ROOT / f'out/{rid}-{style}.mp4'
        run(['render', 'engine/src/index.ts', 'Story', str(mp4), '--crf=19', '--audio-bitrate=192k'], props)
        r = subprocess.run(['ffmpeg', '-nostats', '-i', str(mp4), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
        I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); TP = float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)[-1])
        print(f'{mp4.relative_to(ROOT)}: {I} LUFS, {TP} dBTP', '' if -15 <= I <= -13 and TP <= -1.0 else '  <-- OUT OF SPEC (target -14 LUFS, <= -1 dBTP)')
