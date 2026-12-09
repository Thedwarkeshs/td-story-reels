// Story reel: scene plates with Ken-Burns cameras, caption chips, time-stamp pills, speech bubbles, UI cards, one mixed audio track.
// Timeline comes from engine/story.py. style only picks the plate folder (sets/2d | sets/3d).
// New reel-specific card? Add it to cards.tsx (or a new file), add a field to Beat, render it in Overlay.
import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Call, End, FONT, FrameSlip, Hl, Notif, Order1002, Orders, type OrdersSpec, Review, Stack, type StackItem, T, Tag, WallSlip, Zzz} from './cards';

type Cam = {type: 'wide' | 'push' | 'cu' | 'punch' | 'insert' | 'split' | 'end'; focus?: [number, number]; left?: string; right?: string; lfocus?: number; rfocus?: number};
export type Beat = {
  who: string; plate: string; cam: Cam; start: number; dur: number;
  chip?: string; chipAt?: 'top' | 'bottom'; pill?: string; words?: string; review?: string;
  bubble?: {text: string; x: number; y: number; tail: 'down' | 'up'; w?: number};
  card?: 'notif' | 'call' | 'frame' | 'review' | 'end' | 'order1002' | 'stack'; call?: {time: string; status: string; name?: string; top?: number};
  // extras: series tag, plate grade, explicit chip/pill tops, orders card, wall slip, notif text, stack, zzz, end-card lines, scene dim
  tag?: string; grade?: 'night' | 'dark' | 'sepia'; chipTop?: number; pillTop?: number; orders?: OrdersSpec; wallslip?: boolean;
  notif?: {order: string; sub: string}; stack?: StackItem[]; zzz?: [number, number][]; end?: {l1: string; l2: string; l3?: string; foot?: string}; dim?: number; cardTop?: number;
};
export type StoryTimeline = {id: string; style: '2d' | '3d'; duration: number; beats: Beat[]; have?: string[]; clips?: Record<string, number>; audio?: string; avatar?: boolean};

const W = 1080, H = 1920;
const fonts = delayRender('fonts');
Promise.all([['Archivo', 'Archivo.ttf'], ['BigShoulders', 'BigShoulders.ttf']].map(([family, file]) =>
  new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, {weight: '100 900'}).load().then((f) => document.fonts.add(f)))).then(() => continueRender(fonts));

// A sets/<style>/<plate>.mp4 (image-to-video clip) plays instead of the .png; slowed down to fill a longer beat.
const Plate: React.FC<{name: string; style: string; have: string[]; clips?: Record<string, number>; dur?: number}> = ({name, style, have, clips = {}, dur = 0}) =>
  clips[name]
    ? <OffthreadVideo muted src={staticFile(`sets/${style}/${name}.mp4`)} playbackRate={dur > clips[name] ? clips[name] / dur : 1} style={{width: W, height: H, display: 'block', objectFit: 'cover'}} />
    : have.includes(name)
    ? <Img src={staticFile(`sets/${style}/${name}.png`)} style={{width: W, height: H, display: 'block'}} />
    : <div style={{width: W, height: H, background: 'repeating-linear-gradient(45deg,#5d5d5d 0 40px,#666 40px 80px)', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `800 54px ${FONT}`, color: '#ddd', textAlign: 'center'}}>
        {name}<br />({style}) art pending
      </div>;

// screen = plate * s + t; the focus point slides toward the centre by k, clamped so the plate always covers the frame.
const view = (f: [number, number], s: number, k: number) => {
  const tx = Math.min(0, Math.max(W - W * s, f[0] + (W / 2 - f[0]) * k - f[0] * s));
  const ty = Math.min(0, Math.max(H - H * s, f[1] + (H / 2 - f[1]) * k - f[1] * s));
  return `translate(${tx}px,${ty}px) scale(${s})`;
};

const Scene: React.FC<{b: Beat; style: string; have: string[]; clips?: Record<string, number>}> = ({b, style, have, clips}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const p = Math.min(1, frame / (b.dur * fps));
  const f = b.cam.focus ?? [W / 2, H / 2];
  if (b.cam.type === 'end') return null;
  if (b.cam.type === 'split') {
    const half = (name: string, fx: number, x: number) => (
      <div style={{position: 'absolute', left: x, top: 0, width: W / 2, height: H, overflow: 'hidden'}}>
        <div style={{transform: `translateX(${Math.min(0, Math.max(W / 2 - W, W / 4 - fx))}px)`}}><Plate name={name} style={style} have={have} clips={clips} dur={b.dur} /></div>
      </div>
    );
    return <>{half(b.cam.left!, b.cam.lfocus ?? W / 2, 0)}{half(b.cam.right!, b.cam.rfocus ?? W / 2, W / 2)}<div style={{position: 'absolute', left: W / 2 - 4, width: 8, top: 0, bottom: 0, background: T.ink}} /></>;
  }
  const punch = spring({frame, fps, config: {damping: 12, stiffness: 200}});
  const tf = {
    wide: view(f, 1 + 0.05 * p, 0.5),
    push: view(f, 1 + 0.16 * p, 0.6 * p),
    cu: view(f, 1.45 + 0.06 * p, 1),
    punch: view(f, 1.75 - 0.25 * punch, 1),
    insert: view(f, 1.25, 1),
  }[b.cam.type];
  const grade = b.grade === 'sepia' ? 'sepia(.7) saturate(.85) contrast(1.05) brightness(.95)' : b.grade === 'night' ? 'brightness(.62) saturate(.8)' : b.grade === 'dark' ? `brightness(${interpolate(frame, [0, 18], [0.8, 0.3], {extrapolateRight: 'clamp'})}) saturate(.6)` : undefined;
  const dim = b.dim ? interpolate(frame, [0, 9], [0, b.dim], {extrapolateRight: 'clamp'}) : b.card === 'notif' ? 0.55 : b.card === 'frame' ? interpolate(frame / fps, [0, 0.2, 1.25, 1.6], [0, 0.55, 0.55, 0], {extrapolateRight: 'clamp'}) : 0;
  return (
    <>
      <div style={{position: 'absolute', inset: 0, transformOrigin: '0 0', transform: tf, filter: [b.card === 'notif' ? 'blur(5px)' : '', grade ?? ''].join(' ').trim() || undefined}}><Plate name={b.plate} style={style} have={have} clips={clips} dur={b.dur} />{b.wallslip && <WallSlip />}</div>
      {dim > 0 && <AbsoluteFill style={{background: `rgba(0,0,0,${dim})`}} />}
    </>
  );
};

const pop = (frame: number, fps: number, delay = 0) => spring({frame: frame - delay * fps, fps, config: {damping: 12, stiffness: 220}});

const Chip: React.FC<{text: string; top: number; delay?: number}> = ({text, top, delay = 0}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), p = pop(frame, fps, delay);
  return (
    <div style={{position: 'absolute', top, left: 60, right: 60, display: 'flex', justifyContent: 'center', opacity: p, transform: `scale(${0.85 + 0.15 * p})`}}>
      <div style={{background: 'rgba(18,18,18,.92)', color: T.white, font: `800 54px/1.22 ${FONT}`, padding: '22px 36px', borderLeft: `8px solid ${T.red}`, textAlign: 'center', maxWidth: 900}}><Hl text={text} /></div>
    </div>
  );
};

const Pill: React.FC<{text: string; top: number; delay?: number}> = ({text, top, delay = 0}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), p = pop(frame, fps, delay);
  return (
    <div style={{position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: p, transform: `translateY(${(1 - p) * -20}px)`}}>
      <div style={{background: 'rgba(18,18,18,.9)', color: T.white, font: `700 38px ${FONT}`, padding: '14px 30px', borderRadius: 999, border: `3px solid ${T.red}`}}><Hl text={text} /></div>
    </div>
  );
};

const Bubble: React.FC<{b: NonNullable<Beat['bubble']>}> = ({b}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), p = pop(frame, fps, 0.08);
  const box: React.CSSProperties = b.x < 400 ? {left: Math.max(30, b.x - 140)} : b.x > 680 ? {right: Math.max(30, W - b.x - 140)} : {left: b.x, transform: 'translateX(-50%)'};
  return (
    <div style={{position: 'absolute', inset: 0, opacity: p, transform: `scale(${0.6 + 0.4 * p})`, transformOrigin: `${b.x}px ${b.y}px`}}>
      <div style={{position: 'absolute', ...(b.tail === 'up' ? {top: b.y + 34} : {bottom: H - b.y + 34}), maxWidth: b.w ?? 560, ...box}}>
        <div style={{background: T.white, color: T.ink, font: `700 46px/1.25 ${FONT}`, padding: '20px 30px', border: `5px solid ${T.ink}`}}>
          <Hl text={b.text} mark={{background: T.hl, padding: '0 6px', fontWeight: 800}} />
        </div>
      </div>
      <svg style={{position: 'absolute', left: b.x - 30, top: b.tail === 'up' ? b.y + 2 : b.y - 42, transform: b.tail === 'up' ? 'scaleY(-1)' : undefined}} width={60} height={44}><path d="M4 2 L56 2 L30 42 Z" fill={T.white} stroke={T.ink} strokeWidth={5} strokeLinejoin="round" /><rect x={8} y={0} width={44} height={6} fill={T.white} /></svg>
    </div>
  );
};

const Overlay: React.FC<{b: Beat; i: number; beats: Beat[]; avatar?: boolean}> = ({b, i, beats, avatar}) => {
  const top = b.card === 'call' ? 420 : 240;
  const prev = beats[i - 1];
  return (
    <>
      {b.zzz && <Zzz pts={b.zzz} />}
      {b.tag && <Tag text={b.tag} />}
      {b.card === 'notif' && <Notif {...b.notif} />}
      {b.card === 'call' && b.call && <Call {...b.call} first={prev?.card !== 'call'} />}
      {b.card === 'frame' && <FrameSlip />}
      {b.card === 'review' && b.review && <Review text={b.review} />}
      {b.card === 'end' && <End {...b.end} avatar={avatar} />}
      {b.card === 'order1002' && <Order1002 top={b.cardTop} first={prev?.card !== 'order1002'} />}
      {b.card === 'stack' && b.stack && <Stack items={b.stack} top={b.cardTop} />}
      {b.orders && <Orders {...b.orders} first={!prev?.orders} />}
      {b.chip && <Chip text={b.chip} top={b.chipTop ?? (b.chipAt === 'bottom' ? 1300 : top)} delay={prev?.chip === b.chip ? -5 : b.card === 'frame' ? 0.3 : 0} />}
      {b.pill && <Pill text={b.pill} top={b.pillTop ?? (b.chip ? top + 200 : top)} delay={prev?.pill === b.pill ? -5 : b.chip && b.pillTop === undefined ? 0.7 : 0} />}
      {b.bubble && <Bubble b={b.bubble} />}
    </>
  );
};

export const Story: React.FC<StoryTimeline> = ({style, beats, have = [], clips, audio, avatar}) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: T.ink}}>
      {beats.map((b, i) => (
        <Sequence key={i} from={Math.round(b.start * fps)} durationInFrames={Math.round((b.start + b.dur) * fps) - Math.round(b.start * fps)}>
          <Scene b={b} style={style} have={have} clips={clips} />
          <Overlay b={b} i={i} beats={beats} avatar={avatar} />
        </Sequence>
      ))}
      {audio && <Audio src={staticFile(audio)} />}
    </AbsoluteFill>
  );
};
