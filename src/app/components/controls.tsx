'use client';

export function NBtn({ onClick, label, wide, small, narrow, title }: { onClick: () => void; label: string; wide?: boolean; small?: boolean; narrow?: boolean; title?: string }) {
  const h = small ? '30px' : '38px';
  const mw = wide ? (small ? (narrow ? '38px' : '44px') : '66px') : (small ? (narrow ? '25px' : '28px') : '44px');
  const fs = wide ? (small ? (narrow ? '.66rem' : '.7rem') : '.85rem') : (small ? '1rem' : '1.25rem');
  const br = small ? '10px' : '13px';
  return <button onClick={onClick} aria-label={title} style={{ minWidth: mw, height: h, border: '1px solid var(--gg-bord)', background: 'rgba(255,255,255,.9)', color: 'var(--gg-text)', fontSize: fs, fontWeight: wide ? 700 : 600, borderRadius: br, boxShadow: 'var(--gg-sh)', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'border-color .6s, box-shadow .6s', padding: 0, flex: '0 0 auto' }}>{label}</button>;
}

export function Tog({ left, right, isRight, w, onL, onR, acc, small }: { left: string; right: string; isRight: boolean; w: number; onL: () => void; onR: () => void; acc: string; small?: boolean }) {
  const h = small ? '30px' : '36px';
  const fs = small ? '.68rem' : '.8rem';
  return (
    <div style={{ position: 'relative', display: 'flex', width: `${w}px`, height: h, background: 'rgba(255,255,255,.55)', border: '1px solid var(--gg-bord)', borderRadius: '999px', transition: 'border-color .6s', flex: '0 0 auto' }}>
      <div style={{ position: 'absolute', top: '3px', bottom: '3px', left: '3px', width: 'calc(50% - 3px)', borderRadius: '999px', background: acc, transition: 'transform .32s cubic-bezier(.3,1.1,.4,1), background .6s', transform: isRight ? 'translateX(100%)' : 'none', boxShadow: '0 2px 8px rgba(0,0,0,.08)' }} />
      <button onClick={onL} style={{ flex: 1, position: 'relative', zIndex: 1, border: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: fs, fontWeight: 700, cursor: 'pointer', color: !isRight ? '#fff' : 'var(--gg-tsoft)', transition: 'color .3s', padding: 0 }}>{left}</button>
      <button onClick={onR} style={{ flex: 1, position: 'relative', zIndex: 1, border: 'none', background: 'transparent', fontFamily: 'inherit', fontSize: fs, fontWeight: 700, cursor: 'pointer', color: isRight ? '#fff' : 'var(--gg-tsoft)', transition: 'color .3s', padding: 0 }}>{right}</button>
    </div>
  );
}

/** Dark or white, whichever reads better on the square's colour. */
export const inkOn = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 165 ? '#2E3A48' : '#fff';
};

export function Tick({ size, color }: { size: number; color: string }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block', margin: 'auto' }}><path d="M4 10.5l4.200 4.500L16 5.500" /></svg>
  );
}
