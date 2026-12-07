// UI card kit for story reels: Shopify notification, call screen, framed order slip, review, end card,
// series tag, orders card, wall slip, order card, notification stack, zzz. Numbers are typeset here, never drawn in the art.
import React from 'react';
import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';

import {BRAND, FONT, HEAD, T} from './brand';
export {FONT, HEAD, T};

// "[x]" = highlighted words
export const Hl: React.FC<{text: string; mark?: React.CSSProperties}> = ({text, mark}) => (
  <>{text.split(/\[(.+?)\]/).map((s, i) => (i % 2 ? <span key={i} style={mark ?? {color: T.signal}}>{s}</span> : <span key={i}>{s}</span>))}</>
);

const useIn = (delay = 0, damping = 14) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  return spring({frame: frame - delay * fps, fps, config: {damping, stiffness: 180}});
};

const ShopifyIcon = () => (
  <svg width={104} height={104} viewBox="0 0 104 104">
    <rect width={104} height={104} rx={24} fill="#5E8E3E" />
    <path d="M30 40 h44 l-4 40 h-36 z" fill="#fff" />
    <path d="M40 42 v-8 a12 12 0 0 1 24 0 v8" stroke="#fff" strokeWidth={6} fill="none" />
    <text x={52} y={72} textAnchor="middle" fontFamily="Archivo" fontWeight={900} fontSize={28} fill="#5E8E3E">S</text>
  </svg>
);

export const Notif: React.FC<{order?: string; sub?: string}> = ({order = '#1001', sub = '₹1,499 · COD'}) => {
  const p = useIn(0.05, 13);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 640, transform: `translateY(${(1 - p) * -500}px) scale(${0.9 + 0.1 * p})`, opacity: p,
      background: 'rgba(245,245,242,.97)', borderRadius: 44, padding: '34px 38px', display: 'flex', gap: 30, alignItems: 'center', boxShadow: '0 30px 80px rgba(0,0,0,.55)', font: `600 36px ${FONT}`, color: T.ink}}>
      <ShopifyIcon />
      <div style={{flex: 1}}>
        <div style={{display: 'flex', justifyContent: 'space-between', color: '#6E6E69', fontSize: 30, fontWeight: 600}}><span>SHOPIFY</span><span>now</span></div>
        <div style={{fontSize: 54, fontWeight: 800, marginTop: 6}}>Order <span style={{color: '#3F7A22'}}>{order}</span></div>
        <div style={{fontSize: 40, fontWeight: 600, marginTop: 4}}>{sub}</div>
      </div>
    </div>
  );
};

const Handset = () => (
  <svg width={46} height={46} viewBox="0 0 24 24"><path fill="#fff" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" /></svg>
);

export const Call: React.FC<{time: string; status: string; first: boolean; name?: string; top?: number}> = ({time, status, first, name = 'Customer · Hardik', top = 230}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const p = useIn(0.05);
  const ring = first ? (frame % fps) / fps : 0;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top, transform: first ? `translateY(${(1 - p) * -300}px)` : undefined,
      background: 'rgba(18,18,18,.94)', borderRadius: 40, padding: '28px 34px', display: 'flex', gap: 28, alignItems: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.5)', font: `600 32px ${FONT}`, color: T.white}}>
      <div style={{position: 'relative', width: 92, height: 92, borderRadius: 46, background: T.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        {first && <div style={{position: 'absolute', inset: -14 * ring, borderRadius: '50%', border: `4px solid ${T.green}`, opacity: 1 - ring}} />}
        <Handset />
      </div>
      <div>
        <div style={{fontSize: 42, fontWeight: 800}}>{name}</div>
        <div style={{fontSize: 32, color: T.muted, marginTop: 4}}>{time} · <span style={{color: first ? T.signal : T.soft}}>{status}</span></div>
      </div>
    </div>
  );
};

export const FrameSlip: React.FC = () => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const p = useIn(0, 13), st = useIn(0.35, 9);
  const out = interpolate(frame / fps, [1.25, 1.6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', left: 150, width: 780, top: 420, opacity: Math.min(p, out), transform: `scale(${(0.8 + 0.2 * p) * (0.7 + 0.3 * out)}) rotate(-2deg)`}}>
      <div style={{border: '30px solid #6B4423', boxShadow: 'inset 0 0 0 6px #8B5A2B, 0 30px 70px rgba(0,0,0,.55)', background: '#F3EBDD', padding: 44}}>
        <div style={{background: '#fff', padding: '40px 40px 34px', font: `600 34px ${FONT}`, color: T.ink, position: 'relative', boxShadow: '0 4px 14px rgba(0,0,0,.15)'}}>
          <div style={{fontSize: 28, color: '#6E6E69', letterSpacing: 3}}>{`${BRAND.store} · ${BRAND.city}`.toUpperCase()}</div>
          <div style={{fontSize: 72, fontWeight: 900, margin: '14px 0 18px', whiteSpace: 'nowrap'}}>ORDER #1001</div>
          <div>Cotton kurta (M) × 1</div>
          <div style={{marginTop: 8}}>₹1,499 · COD</div>
          <div style={{marginTop: 8, color: '#6E6E69', fontSize: 28}}>Customer: Hardik · Adajan</div>
          <div style={{height: 70}} />
          <div style={{position: 'absolute', right: 30, bottom: 40, transform: `rotate(-12deg) scale(${2.2 - 1.2 * st})`, opacity: st,
            border: `6px solid ${T.red}`, color: T.red, borderRadius: 14, padding: '6px 16px', fontSize: 34, fontWeight: 900}}>PEHLA ORDER</div>
        </div>
      </div>
    </div>
  );
};

export const Review: React.FC<{text: string}> = ({text}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const p = useIn(0.3, 14);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 230, opacity: p, transform: `translateY(${(1 - p) * -260}px)`,
      background: '#fff', borderRadius: 36, padding: '30px 36px 34px', boxShadow: '0 24px 70px rgba(0,0,0,.45)', font: `500 36px ${FONT}`, color: T.ink}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
        <div><div style={{fontSize: 38, fontWeight: 800}}>{BRAND.store}</div><div style={{fontSize: 26, color: '#6E6E69'}}>Reviews · pehla review</div></div>
        <div style={{background: '#FFE14D', borderRadius: 10, padding: '4px 14px', fontSize: 24, fontWeight: 800}}>NEW</div>
      </div>
      <div style={{display: 'flex', gap: 18, alignItems: 'center', marginTop: 22}}>
        <div style={{width: 64, height: 64, borderRadius: 32, background: '#3B6FD8', color: '#fff', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>H</div>
        <div><div style={{fontWeight: 700}}>Hardik P.</div><div style={{fontSize: 24, color: '#6E6E69'}}>{BRAND.city} · abhi abhi</div></div>
      </div>
      <div style={{fontSize: 52, color: T.star, margin: '14px 0 6px', letterSpacing: 4}}>
        {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{opacity: frame / fps > 0.5 + i * 0.12 ? 1 : 0.15}}>★</span>)}
      </div>
      <div style={{lineHeight: 1.32}}>‘<Hl text={text} mark={{background: T.hl, padding: '0 6px', fontWeight: 800}} />’</div>
    </div>
  );
};

// stack (42): one block centred in the 4:5 safe area (y 285-1635), avatar 1.4x centred under the chip; 08 keeps its original absolute layout.
export const End: React.FC<{l1?: string; l2?: string; l3?: string; foot?: string; stack?: boolean; avatar?: boolean}> = ({l1 = 'Pehla online order', l2 = 'kabhi nahi bhoolta.', l3 = 'Aapka kab aayega?', foot, stack = true, avatar}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const t = frame / fps;
  const a = useIn(0), b = useIn(0.8), c = useIn(1.7), d = useIn(2.5), file = useIn(4.0, 11), me = useIn(0.4, 15);
  const K = BRAND.keyword, typed = K.slice(0, Math.max(0, Math.min(K.length, Math.floor((t - 3.0) / 0.2) + 1)));
  const line = (p: number): React.CSSProperties => ({opacity: p, transform: `translateY(${(1 - p) * 30}px)`});
  const G = stack ? 64 : 0;
  const me_ = (w: number): React.ReactNode => (
    <>
      {avatar && <Img src={staticFile(BRAND.avatar)} style={{width: w, display: 'block', margin: '0 auto', borderBottom: `4px solid ${T.red}`}} />}
      <div style={{font: `700 ${avatar ? 30 : 44}px ${FONT}`, textTransform: 'none', color: T.soft, marginTop: 10}}>{BRAND.handle}</div>
    </>
  );
  return (
    <div style={{position: 'absolute', inset: 0, background: T.ink, font: `900 96px ${HEAD}`, textTransform: 'uppercase', lineHeight: 0.92, color: T.white, textAlign: 'center'}}>
      <div style={stack ? {position: 'absolute', top: 285, height: 1350, left: 0, right: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center'} : {position: 'absolute', top: 470, left: 0, right: 0}}>
        <div style={{...line(a), color: t < 0.8 ? '#8A8A86' : T.white}}>{l1}</div>
        <div style={{...line(b), color: T.red, fontSize: 112, marginTop: 6}}>{l2}</div>
        {l3 && <div style={{...line(c), fontSize: 70, fontWeight: 800, marginTop: 30}}>{l3}</div>}
        <div style={{...line(d), font: `600 34px ${FONT}`, textTransform: 'none', color: T.soft, marginTop: stack ? G : 70}}>Comment <span style={{color: T.signal, fontWeight: 800}}>{K}</span>, {BRAND.commentLine}</div>
        <div style={{...line(d), margin: '24px auto 0', width: 820, display: 'flex', alignItems: 'center', gap: 20, padding: '20px 26px', borderRadius: 999, border: '2px solid #3A3A38', background: T.surf, textAlign: 'left', font: `600 38px ${FONT}`, textTransform: 'none'}}>
          <div style={{width: 56, height: 56, borderRadius: 28, background: T.red}} />
          <div style={{flex: 1, color: typed ? T.white : '#6E6E69'}}>{typed || 'Add a comment…'}{typed && frame % 20 < 10 ? <span style={{color: T.signal}}>|</span> : null}</div>
          <div style={{color: typed.length === K.length ? '#4C9AFF' : '#2E4A70', fontSize: 34, fontWeight: 800}}>Post</div>
        </div>
        <div style={{opacity: file, transform: `scale(${0.7 + 0.3 * file})`, margin: `${stack ? G : 34}px auto 0`, width: 620, display: 'flex', alignItems: 'center', gap: 22, padding: '22px 28px', background: T.surf, border: `2px solid ${T.red}`, textAlign: 'left', textTransform: 'none'}}>
          <div style={{width: 70, height: 86, background: T.red, font: `900 24px ${FONT}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: 10}}>PDF</div>
          <div><div style={{font: `900 48px ${HEAD}`, textTransform: 'uppercase'}}>{BRAND.freebie}</div><div style={{font: `800 32px ${FONT}`, color: T.signal}}>FREE</div></div>
        </div>
        {stack && <div style={{marginTop: G, opacity: me, transform: `translateY(${(1 - me) * 40}px)`}}>{me_(420)}</div>}
      </div>
      {!stack && <div style={{position: 'absolute', right: 120, bottom: 440, width: 300, opacity: me, transform: `translateY(${(1 - me) * 40}px)`}}>{me_(300)}</div>}
      {foot && <div style={{position: 'absolute', left: 0, right: 0, bottom: 300, font: `500 26px ${FONT}`, textTransform: 'none', color: '#6E6E69'}}>{foot}</div>}
    </div>
  );
};

const GREY = '#6E6E69', SHOP = '#3F7A22';

export const Tag: React.FC<{text: string}> = ({text}) => (
  <div style={{position: 'absolute', top: 285, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
    <div style={{background: T.red, color: T.white, font: `900 34px ${HEAD}`, letterSpacing: 3, textTransform: 'uppercase', padding: '6px 22px'}}>{text}</div>
  </div>
);

// steps: [refresh #, clock, seconds into the beat]. Each step shows a spinner for 0.35 s, then "0 naye orders".
export type OrdersSpec = {top?: number; steps: [number, string, number][]};
export const Orders: React.FC<OrdersSpec & {first: boolean}> = ({top = 380, steps, first}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const k = Math.max(0, steps.reduce((a, s, i) => (t >= s[2] ? i : a), 0));
  const [n, clock, at] = steps[k];
  const p = useIn(0.02), st = spring({frame: frame - at * fps, fps, config: {damping: 9, stiffness: 260}});
  const spin = t - at < 0.35;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, opacity: first ? p : 1, transform: first ? `translateY(${(1 - p) * -200}px)` : undefined}}>
      <div style={{background: '#fff', borderRadius: 36, padding: '26px 34px 24px', boxShadow: '0 24px 70px rgba(0,0,0,.45)', font: `600 30px ${FONT}`, color: T.ink}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <div style={{width: 44, height: 44, borderRadius: 12, background: '#5E8E3E', color: '#fff', font: `900 26px ${FONT}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>K</div>
            <div style={{fontSize: 34, fontWeight: 800}}>{BRAND.store} · Orders</div>
          </div>
          <div style={{fontSize: 30, fontWeight: 700, color: SHOP}}>{clock}</div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, margin: '14px 0 10px', height: 128}}>
          {spin ? (
            <>
              <div style={{width: 84, height: 84, margin: '0 16px', borderRadius: '50%', border: '10px solid #E3E3DE', borderTopColor: SHOP, transform: `rotate(${frame * 30}deg)`}} />
              <div style={{fontSize: 44, fontWeight: 700, color: GREY}}>Refreshing…</div>
            </>
          ) : (
            <>
              <div style={{font: `900 140px/1 ${HEAD}`, color: T.ink, width: 116, textAlign: 'center'}}>0</div>
              <div>
                <div style={{fontSize: 50, fontWeight: 800}}>naye orders</div>
                <div style={{fontSize: 28, color: GREY, marginTop: 2}}>Pull to refresh</div>
              </div>
            </>
          )}
        </div>
        <div style={{fontSize: 26, color: GREY, borderTop: '2px solid #ECECE8', paddingTop: 14}}>Aakhri order: kal raat 2:47 AM · <span style={{color: SHOP, fontWeight: 700}}>#1001</span></div>
      </div>
      <div style={{position: 'absolute', right: -14, bottom: -40, transform: `rotate(-6deg) scale(${1.35 - 0.35 * st})`, background: T.red, color: T.white,
        font: `900 56px ${HEAD}`, letterSpacing: 2, padding: '6px 24px', border: `4px solid ${T.white}`, boxShadow: '0 10px 24px rgba(0,0,0,.4)'}}>REFRESH #{n}</div>
    </div>
  );
};

// The order slip, small, inside the blank slip the s42 godown plates have on the wall (plate pixels, moves with the camera).
export const WallSlip: React.FC<{box?: [number, number, number, number]}> = ({box = [154, 652, 426, 817]}) => {
  const [x0, y0, x1, y1] = box;
  return (
    <div style={{position: 'absolute', left: x0, top: y0, width: x1 - x0, height: y1 - y0, background: '#FBF8F1', padding: '18px 20px', boxSizing: 'border-box', font: `600 15px ${FONT}`, color: T.ink, overflow: 'hidden'}}>
      <div style={{fontSize: 11, color: GREY, letterSpacing: 1.5}}>{`${BRAND.store} · ${BRAND.city}`.toUpperCase()}</div>
      <div style={{fontSize: 28, fontWeight: 900, margin: '4px 0 6px', whiteSpace: 'nowrap'}}>ORDER #1001</div>
      <div>Cotton kurta (M) × 1</div>
      <div style={{fontSize: 13, color: GREY, marginTop: 3}}>Customer: Hardik · Adajan</div>
      <div style={{position: 'absolute', right: 14, bottom: 12, transform: 'rotate(-12deg)', border: `3px solid ${T.red}`, color: T.red, borderRadius: 6, padding: '1px 7px', fontSize: 15, fontWeight: 900}}>PEHLA ORDER</div>
    </div>
  );
};

export const Order1002: React.FC<{top?: number; first: boolean}> = ({top = 380, first}) => {
  const p = useIn(0.05, 13);
  const row = (k: string, v: string) => (
    <div style={{display: 'flex', padding: '12px 0', borderTop: '2px solid #ECECE8'}}>
      <div style={{width: 210, color: GREY}}>{k}</div>
      <div style={{flex: 1, fontWeight: 700}}><Hl text={v} mark={{background: T.hl, padding: '0 6px', fontWeight: 800}} /></div>
    </div>
  );
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, opacity: first ? p : 1, transform: first ? `translateY(${(1 - p) * -260}px) scale(${0.92 + 0.08 * p})` : undefined,
      background: '#fff', borderRadius: 36, padding: '30px 38px 20px', boxShadow: '0 24px 70px rgba(0,0,0,.45)', font: `500 34px ${FONT}`, color: T.ink}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <div style={{fontSize: 26, color: GREY, letterSpacing: 3}}>{`${BRAND.store} · ${BRAND.city}`.toUpperCase()}</div>
        <div style={{fontSize: 26, color: GREY}}>via website</div>
      </div>
      <div style={{font: `900 92px/1 ${HEAD}`, margin: '12px 0 16px', color: SHOP}}>ORDER #1002</div>
      {row('Customer', '[Kunal]')}
      {row('Address', `${BRAND.store}, ${BRAND.city}`)}
      {row('Item', 'Cotton kurta × 1')}
      {row('Note', '“Test hai, ignore karna”')}
    </div>
  );
};

// Overnight Shopify notifications, newest on top, one every `at` seconds; red badge = orders so far.
export type StackItem = {order: string; line: string; time: string; badge: number; at: number};
export const Stack: React.FC<{items: StackItem[]; top?: number}> = ({items, top = 400}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const shown = items.filter((it) => t >= it.at);
  const badge = shown.length ? shown[shown.length - 1].badge : 0;
  const lastAt = shown.length ? shown[shown.length - 1].at : 0;
  const bp = spring({frame: frame - lastAt * fps, fps, config: {damping: 8, stiffness: 260}});
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top}}>
      {shown.slice().reverse().map((it, i) => {
        const p = spring({frame: frame - it.at * fps, fps, config: {damping: 14, stiffness: 200}});
        return (
          <div key={it.order} style={{position: 'absolute', left: 0, right: 0, top: i * 170 + (i === 0 ? (1 - p) * -120 : 0), opacity: i === 0 ? p : 1 - 0.12 * i,
            transform: `scale(${1 - 0.03 * i})`, background: 'rgba(245,245,242,.97)', borderRadius: 40, padding: '24px 30px', display: 'flex', gap: 24, alignItems: 'center',
            boxShadow: '0 20px 60px rgba(0,0,0,.45)', font: `600 32px ${FONT}`, color: T.ink}}>
            <div style={{width: 84, height: 84, borderRadius: 20, background: '#5E8E3E', color: '#fff', font: `900 44px ${FONT}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>S</div>
            <div style={{flex: 1, minWidth: 0}}>
              <div style={{display: 'flex', justifyContent: 'space-between', color: GREY, fontSize: 26}}><span>SHOPIFY · New order</span><span>{it.time}</span></div>
              <div style={{fontSize: 40, fontWeight: 800, marginTop: 4, whiteSpace: 'nowrap'}}>Order <span style={{color: SHOP}}>{it.order}</span></div>
              <div style={{fontSize: 30, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}><Hl text={it.line} mark={{background: T.hl, padding: '0 6px', fontWeight: 800}} /></div>
            </div>
          </div>
        );
      })}
      {badge > 0 && (
        <div style={{position: 'absolute', right: -30, top: -50, minWidth: 76, height: 76, borderRadius: 38, background: T.red, color: T.white, border: `4px solid ${T.white}`,
          font: `900 46px/68px ${HEAD}`, textAlign: 'center', transform: `scale(${1.4 - 0.4 * bp})`, zIndex: 5}}>+{badge}</div>
      )}
    </div>
  );
};

export const Zzz: React.FC<{pts: [number, number][]}> = ({pts}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  return (
    <>
      {pts.map(([x, y], i) => [0, 1, 2].map((j) => {
        const ph = ((frame / fps + i * 0.7 + j * 0.45) % 1.6) / 1.6;
        return <div key={`${i}-${j}`} style={{position: 'absolute', left: x + j * 26 + ph * 20, top: y - j * 40 - ph * 50, opacity: Math.sin(ph * Math.PI), font: `900 ${40 + j * 12}px ${HEAD}`, color: T.white, textShadow: '0 3px 10px rgba(0,0,0,.6)'}}>Z</div>;
      }))}
    </>
  );
};
