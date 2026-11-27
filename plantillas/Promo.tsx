import React from 'react';
import {Img, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate, Easing} from 'remotion';
import {KFCard, KFCardData} from './KFCard';

/* Plantilla fija del final (27/11/2026): buscador de Kit Finder + carrusel de 4 tarjetas grandes (1,2 s cada una: ~1 s fija para leer precio, talla y tienda + giro).
   Sale una tarjeta en grande, gira y se va a la izquierda, y entra la siguiente desde la derecha. */
const GREEN = '#0AB050', INK = '#16181D';
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const pop = (fr: number, at: number, d = 12, s = 180) => fr < at ? 0 : spring({frame: fr - at, fps: 30, config: {damping: d, stiffness: s, mass: 0.7}});
export const Promo: React.FC<{query: string; cards: KFCardData[]; start: number; typeAt: number; cardsAt: number}> = ({query, cards, start, typeAt, cardsAt}) => {
  const fr = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const n = Math.max(0, Math.min(query.length, Math.floor((fr - typeAt) / 1.5)));
  const done = typeAt + query.length * 1.5;
  const list = cards.slice(0, 4);
  const per = (durationInFrames - cardsAt) / list.length;
  const T = 6; // frames del giro
  return <>
    <div style={{position: 'absolute', left: 70, top: 535, width: 880, display: 'flex', alignItems: 'center', gap: 22, zIndex: 2}}>
      <Img src={staticFile('img/logo.png')} style={{width: 280, transform: `scale(${pop(fr, start)})`}} />
      <div style={{flex: 1, height: 104, background: '#fff', borderRadius: 60, boxShadow: '0 16px 34px rgba(70,52,20,0.2)', display: 'flex', alignItems: 'center', padding: '0 10px 0 34px', justifyContent: 'space-between', transform: `scaleX(${pop(fr, start + 2, 15)})`, transformOrigin: 'left'}}>
        <div style={{fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: 40, color: INK, whiteSpace: 'nowrap'}}>{query.slice(0, n)}<span style={{color: GREEN, opacity: Math.floor(fr / 8) % 2}}>|</span></div>
        <div style={{width: 86, height: 86, borderRadius: 43, background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.18 * Math.max(0, 1 - Math.abs(fr - done - 3) / 5)})`}}>
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round"><circle cx="10" cy="10" r="6.5" /><path d="M15 15l6 6" /></svg>
        </div>
      </div>
    </div>
    <div style={{position: 'absolute', left: 0, top: 695, width: 1080, height: 800, perspective: 1400}}>
      {list.map((c, i) => {
        const inAt = cardsAt + i * per, outAt = cardsAt + (i + 1) * per - T;
        if (fr < inAt - 1 || (i < list.length - 1 && fr > outAt + T)) return null;
        const pin = i === 0 ? pop(fr, inAt, 13, 140) : interpolate(fr, [inAt - T, inAt], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
        const pout = i === list.length - 1 ? 0 : interpolate(fr, [outAt, outAt + T], [0, 1], {...cl, easing: Easing.in(Easing.cubic)});
        const x = i === 0 ? 0 : (1 - pin) * 760;
        const tx = x - pout * 820, ry = (i === 0 ? 0 : (1 - pin) * -40) + pout * 45, rz = pout * -8;
        const s = (i === 0 ? 0.6 + 0.4 * pin : 0.85 + 0.15 * pin) * (1 - 0.15 * pout);
        const W = 520;
        return <div key={i} style={{position: 'absolute', left: 540 - W / 2, top: 0, transform: `translateX(${tx}px) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${s})`, opacity: i === 0 ? Math.min(1, pin * 1.5) : 1}}>
          <KFCard {...c} width={W} />
        </div>;
      })}
    </div>
  </>;
};
