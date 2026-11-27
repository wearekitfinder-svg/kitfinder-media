import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import '@fontsource/bebas-neue/400.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/800.css';

/* Outro oficial de Kit Finder, versión crema, hecha desde cero (108 fotogramas, 30 fps).
   Misma secuencia que la negra: balón bota 3 veces → aro de lupa → mango → barra → letras giran → brillo → LINK IN BIO → fundido. */
const CREAM = '#F3EBDA', INK = '#16181D', GREEN = '#0AB050';
const cl = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};
const CX = 182, CY = 903, R_OUT = 118, R_IN = 80, BALL = 146;

const ballPos = (f: number) => {
  // x: viene de la derecha arriba y frena en la lupa
  const x = interpolate(f, [0, 48], [590, CX], {...cl, easing: Easing.out(Easing.quad)});
  // y: caída + 3 botes (contactos en 16, 32, 42, reposo 48)
  const seg = (a: number, b: number, top: number) => { const t = (f - a) / (b - a); return CY - (CY - top) * 4 * t * (1 - t); };
  let y: number, squash = 0;
  if (f < 16) { const t = f / 16; y = 142 + (CY - 142) * t * t; }
  else if (f < 32) y = seg(16, 32, 640);
  else if (f < 42) y = seg(32, 42, 810);
  else if (f < 48) y = seg(42, 48, 875);
  else y = CY;
  for (const [c, s] of [[16, 0.2], [32, 0.13], [42, 0.07], [48, 0.03]] as const) squash = Math.max(squash, s * Math.max(0, 1 - Math.abs(f - c) / 2));
  return {x, y, squash, rot: interpolate(f, [0, 48], [-260, 0], cl)};
};

const LETTERS = ['K', 'I', 'T', ' ', 'F', 'I', 'N', 'D', 'E', 'R'];

export const OutroCream: React.FC = () => {
  const f = useCurrentFrame();
  const b = ballPos(f);
  const ring = interpolate(f, [50, 57], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
  const handle = interpolate(f, [55, 61], [0, 1], {...cl, easing: Easing.out(Easing.back(1.6))});
  const bar = interpolate(f, [62, 72], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const shine = interpolate(f, [79, 90], [-200, 1150], cl);
  const txt = interpolate(f, [84, 91], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
  const fade = interpolate(f, [99, 107], [1, 0], cl);
  const barL = CX + 60, barR = 1011, barT = 822, barB = 983, barW = (barR - barL) * bar;
  const C = 2 * Math.PI * (R_OUT - 20);
  return <AbsoluteFill style={{background: CREAM, overflow: 'hidden'}}>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 52%, rgba(10,176,80,0.13), rgba(10,176,80,0) 46%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(120,90,40,0.16) 100%)'}} />
    <AbsoluteFill style={{opacity: fade}}>
      {/* sombra suave del logo */}
      <div style={{position: 'absolute', left: CX - R_OUT + 8, top: CY - R_OUT + 14, width: R_OUT * 2, height: R_OUT * 2, borderRadius: '50%', background: 'rgba(80,60,25,0.22)', filter: 'blur(14px)', opacity: ring}} />
      <div style={{position: 'absolute', left: barL + 8, top: barT + 14, width: barW, height: barB - barT, borderRadius: 22, background: 'rgba(80,60,25,0.2)', filter: 'blur(14px)'}} />
      {/* barra: sale desde detrás de la lupa */}
      {bar > 0 && <div style={{position: 'absolute', left: barL, top: barT, width: barW, height: barB - barT, overflow: 'hidden', borderRadius: '0 22px 22px 0'}}>
        <div style={{position: 'absolute', inset: 0, width: barR - barL, background: 'linear-gradient(180deg,#2a2d33,#16181D 55%,#0e1013)', border: '7px solid #fff', borderLeft: 'none', borderRadius: '0 22px 22px 0', boxSizing: 'border-box'}} />
        {/* letras tipo marcador */}
        <div style={{position: 'absolute', left: 402 - barL, top: 0, height: barB - barT, display: 'flex', alignItems: 'center', perspective: 600}}>
          {LETTERS.map((l, i) => { const st = 70 + i * 0.8; const p = interpolate(f, [st, st + 6], [0, 1], {...cl, easing: Easing.out(Easing.back(1.4))});
            return <span key={i} style={{display: 'inline-block', width: l === ' ' ? 34 : undefined, fontFamily: "'Bebas Neue', sans-serif", fontSize: 142, lineHeight: 1, paddingTop: 14, color: i < 3 ? '#fff' : GREEN, transform: `rotateX(${(1 - p) * 90}deg)`, opacity: p > 0 ? 1 : 0, letterSpacing: 2}}>{l}</span>; })}
        </div>
        <div style={{position: 'absolute', top: 0, left: shine - barL, width: 120, height: '100%', background: 'linear-gradient(100deg, rgba(255,255,255,0), rgba(255,255,255,0.35), rgba(255,255,255,0))', transform: 'skewX(-18deg)'}} />
      </div>}
      {/* mango */}
      <svg width="1080" height="1920" style={{position: 'absolute'}}>
        <g transform={`translate(${CX - 40} ${CY + 98}) rotate(22)`} opacity={handle > 0 ? 1 : 0}>
          <rect x="-24" y="0" width="48" height={180 * handle} rx="24" fill={INK} stroke="#fff" strokeWidth="7" />
        </g>
        {/* aro de la lupa: se dibuja alrededor del balón */}
        <circle cx={CX} cy={CY} r={R_OUT - 3} fill="none" stroke="#fff" strokeWidth={8 * ring} opacity={ring > 0 ? 1 : 0} />
        <circle cx={CX} cy={CY} r={R_OUT - 20} fill="none" stroke={INK} strokeWidth={30} strokeDasharray={`${C * ring} ${C}`} transform={`rotate(-90 ${CX} ${CY})`} strokeLinecap="round" opacity={ring > 0 ? 1 : 0} />
        <circle cx={CX} cy={CY} r={R_IN - 3} fill="none" stroke="#fff" strokeWidth={6 * ring} />
      </svg>
      {/* balón */}
      <div style={{position: 'absolute', left: b.x - BALL / 2, top: b.y - BALL / 2, width: BALL, height: BALL, transform: `scale(${1 + b.squash}, ${1 - b.squash}) rotate(${b.rot}deg)`, transformOrigin: '50% 90%', filter: 'drop-shadow(0 10px 10px rgba(80,60,25,0.25))'}}>
        <Img src={staticFile('img/ball.png')} style={{width: '100%', height: '100%'}} />
      </div>
      {/* LINK IN BIO */}
      <div style={{position: 'absolute', top: 1196, width: '100%', paddingLeft: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', left: -70, opacity: txt, transform: `translateY(${(1 - txt) * 20}px)`}}>
        <div style={{fontFamily: "'Inter', sans-serif", fontWeight: 800, fontSize: 64, color: INK}}>LINK IN <span style={{color: GREEN}}>BIO</span></div>
        <div style={{fontFamily: "'Inter', sans-serif", fontWeight: 600, fontSize: 32, color: '#6b6f78', marginTop: 10}}>wearekitfinder.com</div>
      </div>
    </AbsoluteFill>
    <Img src={staticFile('img/grain.png')} style={{position: 'absolute', width: 1080, height: 1920, opacity: 0.5, mixBlendMode: 'multiply'}} />
  </AbsoluteFill>;
};
