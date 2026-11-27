import React from 'react';
import {Img, staticFile} from 'remotion';
import '@fontsource/outfit/500.css';
import '@fontsource/outfit/600.css';
import '@fontsource/outfit/700.css';

/* Plantilla de tarjeta de Kit Finder (copia de la tarjeta de resultados de wearekitfinder.com).
   Se rellena en cada vídeo: foto, precio, talla y tienda. */
export type KFCardData = {img: string; price: string; size: string; store: string; tint?: string; fav?: boolean};
const G = '#1FAF6D', G800 = '#1e2530', G200 = '#e2e6ea', G100 = '#f0f2f4', G600 = '#5a6472';
const OUT = "'Outfit', sans-serif";

export const KFCard: React.FC<KFCardData & {width: number; style?: React.CSSProperties}> = ({img, price, size, store, tint = '#f2f4f6', fav = false, width, style}) => {
  const k = width / 220;
  return <div style={{width, background: '#fff', border: `${Math.max(1, k)}px solid ${G200}`, borderRadius: 12 * k, overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: `0 ${8 * k}px ${28 * k}px rgba(0,0,0,.14)`, fontFamily: OUT, ...style}}>
    <div style={{position: 'relative', width, height: width, background: tint, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Img src={staticFile(`img/${img}`)} style={{width: '100%', height: '100%', objectFit: 'contain', borderRadius: 8 * k}} />
      <span style={{position: 'absolute', bottom: 10 * k, right: 10 * k, background: G, color: '#fff', fontSize: 11 * k, fontWeight: 600, padding: `${3 * k}px ${8 * k}px`, borderRadius: 5 * k, whiteSpace: 'nowrap'}}>{store}</span>
      <div style={{position: 'absolute', top: 8 * k, right: 8 * k, width: 30 * k, height: 30 * k, borderRadius: '50%', background: 'rgba(255,255,255,.88)', boxShadow: `0 ${k}px ${4 * k}px rgba(0,0,0,.12)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <svg width={16 * k} height={16 * k} viewBox="0 0 24 24" fill={fav ? '#e63946' : 'none'} stroke={fav ? '#e63946' : '#9aa3ad'} strokeWidth="2" strokeLinecap="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
      </div>
    </div>
    <div style={{padding: `${12 * k}px ${14 * k}px ${14 * k}px`, display: 'flex', flexDirection: 'column'}}>
      <div style={{display: 'flex', alignItems: 'center', marginBottom: 6 * k}}>
        <span style={{fontSize: 18 * k, fontWeight: 700, color: G800}}>{price}</span>
        <span style={{marginLeft: 'auto', fontSize: 10 * k, background: G100, color: G600, padding: `${3 * k}px ${7 * k}px`, borderRadius: 4 * k, fontWeight: 500}}>{size}</span>
      </div>
      <div style={{background: G, color: '#fff', borderRadius: 8 * k, padding: 9 * k, fontSize: 13 * k, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 * k}}>
        <svg width={13 * k} height={13 * k} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
        View in store
      </div>
    </div>
  </div>;
};
