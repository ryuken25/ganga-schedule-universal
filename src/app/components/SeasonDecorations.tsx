'use client';

import { useRef, useEffect, useCallback, useState } from 'react';
import type { SeasonKey } from '@/lib/season/themes';
import type { LangKey } from '@/lib/i18n';
import { LANG } from '@/lib/i18n';

type Props = {
  season: SeasonKey;
  lang: LangKey;
};

export default function SeasonDecorations({ season, lang }: Props) {
  const L = LANG[lang];
  const umbWrapRef = useRef<HTMLDivElement>(null);
  const [scoopOn, setScoopOn] = useState(false);
  const uxRef = useRef(0);
  const uyRef = useRef(0);

  useEffect(() => {
    const w = umbWrapRef.current;
    if (!w) return;
    const vw = window.innerWidth;
    uxRef.current = 0;
    uyRef.current = (vw >= 920 && vw < 1420) ? 116 : 0;
    w.style.transform = `translate(0px, ${uyRef.current}px)`;
  }, [season]);

  const umbDown = useCallback((e: React.PointerEvent) => {
    const w = umbWrapRef.current;
    if (!w) return;
    e.preventDefault();
    const sx = e.clientX, sy = e.clientY;
    const ox = uxRef.current, oy = uyRef.current;
    w.style.cursor = 'grabbing';
    const pm = (ev: PointerEvent) => {
      let nx = ox + ev.clientX - sx, ny = oy + ev.clientY - sy;
      const vw = window.innerWidth, vh = window.innerHeight;
      nx = Math.max(-(vw - 185), Math.min(30, nx));
      ny = Math.max(-(vh - 255), Math.min(150, ny));
      uxRef.current = nx; uyRef.current = ny;
      w.style.transform = `translate(${nx}px, ${ny}px)`;
    };
    const pu = () => {
      w.style.cursor = 'grab';
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
      window.removeEventListener('pointercancel', pu);
    };
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    window.addEventListener('pointercancel', pu);
  }, []);

  const crabReturnFn = useCallback((w: HTMLElement) => {
    const r = w.getBoundingClientRect();
    const strip = w.parentElement?.getBoundingClientRect();
    if (!strip) return;
    w.style.transition = 'top .5s cubic-bezier(.35,1.3,.5,1)';
    w.style.top = (strip.bottom - r.height) + 'px';
    setTimeout(() => {
      if (!w.isConnected) return;
      w.style.transition = '';
      const pct = Math.max(3, Math.min(78, (r.left / window.innerWidth) * 100));
      const delay = -(17 * 0.46 * ((pct - 3) / 75));
      w.style.position = 'absolute';
      w.style.top = 'auto';
      w.style.bottom = '0';
      w.style.right = 'auto';
      w.style.left = pct + '%';
      w.style.animation = `gg-crab 17s ease-in-out ${delay.toFixed(2)}s infinite`;
    }, 520);
  }, []);

  const toolDown = useCallback((e: React.PointerEvent) => {
    const w = e.currentTarget as HTMLElement;
    if (!w) return;
    e.preventDefault();
    const r0 = w.getBoundingClientRect();
    w.style.position = 'fixed';
    w.style.left = r0.left + 'px';
    w.style.top = r0.top + 'px';
    w.style.right = 'auto';
    w.style.bottom = 'auto';
    w.style.margin = '0';
    if (w.dataset.freeze) w.style.animation = 'none';
    w.style.cursor = 'grabbing';
    const sx = e.clientX, sy = e.clientY;
    const pm = (ev: PointerEvent) => {
      let nx = r0.left + ev.clientX - sx, ny = r0.top + ev.clientY - sy;
      nx = Math.max(-r0.width * 0.5, Math.min(window.innerWidth - r0.width * 0.5, nx));
      ny = Math.max(-10, Math.min(window.innerHeight - r0.height * 0.4, ny));
      w.style.left = nx + 'px';
      w.style.top = ny + 'px';
    };
    const pu = () => {
      w.style.cursor = 'grab';
      if (w.dataset.ret) crabReturnFn(w);
      window.removeEventListener('pointermove', pm);
      window.removeEventListener('pointerup', pu);
      window.removeEventListener('pointercancel', pu);
    };
    window.addEventListener('pointermove', pm);
    window.addEventListener('pointerup', pu);
    window.addEventListener('pointercancel', pu);
  }, [crabReturnFn]);

  // The particle engine lives outside React, so tool state reaches it as events.
  const toggleScoop = useCallback(() => {
    setScoopOn(prev => {
      const next = !prev;
      window.dispatchEvent(new CustomEvent('gg-scoop-toggle', { detail: { on: next } }));
      return next;
    });
  }, []);

  const resetSnow = useCallback(() => {
    window.dispatchEvent(new CustomEvent('gg-reset-snow'));
  }, []);

  // Leaving winter drops the tool state the engine was told about.
  useEffect(() => {
    if (season === 'winter') return;
    setScoopOn(false);
    window.dispatchEvent(new CustomEvent('gg-scoop-toggle', { detail: { on: false } }));
  }, [season]);

  const safe = (n: number) => `calc(env(safe-area-inset-bottom, 0px) + ${n}px)`;

  return (
    <>
      {season === 'spring' && (
        <>
          <img src="/assets/sakura/blossom-01.svg" alt="" style={{ position: 'fixed', top: '5%', left: '-16px', width: '56px', zIndex: 2, pointerEvents: 'none', opacity: 0.9, animation: 'gg-sway 4.4s ease-in-out infinite' }} />
          <img src="/assets/sakura/blossom-02.svg" alt="" style={{ position: 'fixed', top: '13%', right: '-10px', width: '46px', zIndex: 2, pointerEvents: 'none', opacity: 0.85, animation: 'gg-sway 5.2s ease-in-out .6s infinite' }} />
          <img src="/assets/characters/spring-bunny.svg" alt="" style={{ position: 'fixed', bottom: safe(8), right: '8px', width: '64px', zIndex: 4, pointerEvents: 'none', animation: 'gg-bob 3.6s ease-in-out infinite' }} />
          <div onPointerDown={toolDown} data-tool="1" title={L.sweepHint} style={{ position: 'fixed', bottom: '2px', left: '10px', zIndex: 5, cursor: 'grab', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
            <img src="/assets/tools/broom.svg" id="gg-broom" alt="" draggable={false} style={{ width: '62px', display: 'block', pointerEvents: 'none', filter: 'drop-shadow(0 6px 12px rgba(140,90,100,.22))' }} />
          </div>
        </>
      )}

      {season === 'tsuyu' && (
        <>
          <img src="/assets/tsuyu/teru-teru.svg" alt="" style={{ position: 'fixed', top: '-2px', left: '11%', width: '48px', zIndex: 2, pointerEvents: 'none', opacity: 0.9, transformOrigin: 'top center', animation: 'gg-swing 3.8s ease-in-out infinite' }} />
          <img src="/assets/tsuyu/umbrella-mini.svg" alt="" style={{ position: 'fixed', top: '15%', right: '7%', width: '56px', zIndex: 2, pointerEvents: 'none', opacity: 0.8, animation: 'gg-drift 7s ease-in-out infinite' }} />
          <img src="/assets/characters/tsuyu-frog.svg" alt="" style={{ position: 'fixed', bottom: safe(6), left: '6px', width: '62px', zIndex: 4, pointerEvents: 'none', animation: 'gg-breathe 3.4s ease-in-out infinite' }} />
          <img src="/assets/tsuyu/hydrangea.svg" alt="" style={{ position: 'fixed', bottom: safe(-4), left: '70px', width: '74px', zIndex: 4, pointerEvents: 'none', animation: 'gg-bob 4.6s ease-in-out infinite' }} />
          <div ref={umbWrapRef} onPointerDown={umbDown} style={{ position: 'fixed', bottom: 0, right: '-8px', zIndex: 5, cursor: 'grab', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
            <div style={{ position: 'absolute', top: '-24px', left: '44%', transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: '.66rem', fontWeight: 700, color: '#4A7CA8', background: 'rgba(255,255,255,.88)', padding: '3px 10px', borderRadius: '999px', boxShadow: '0 2px 8px rgba(90,110,150,.18)', animation: 'gg-hintpulse 2.4s ease-in-out infinite' }}>
              {L.dragHint}
            </div>
            <img src="/assets/tsuyu/umbrella-hero.svg" id="gg-umb" alt="" draggable={false} style={{ width: 'clamp(158px, 44vw, 208px)', display: 'block', filter: 'drop-shadow(0 12px 22px rgba(90,110,150,.24))', animation: 'gg-bob 5s ease-in-out infinite', pointerEvents: 'none' }} />
          </div>
        </>
      )}

      {season === 'summer' && (
        <>
          <img src="/assets/summer/windchime.svg" alt="" style={{ position: 'fixed', top: '-2px', right: '13%', width: '46px', zIndex: 4, pointerEvents: 'none', transformOrigin: 'top center', animation: 'gg-swing 3.1s ease-in-out infinite' }} />
          <img src="/assets/characters/summer-sunflower.svg" alt="" style={{ position: 'fixed', bottom: safe(8), right: '8px', width: '62px', zIndex: 4, pointerEvents: 'none', animation: 'gg-bob 3.8s ease-in-out infinite' }} />
          <div style={{ position: 'fixed', bottom: safe(2), left: 0, right: 0, height: '56px', zIndex: 4, pointerEvents: 'none' }}>
            <div onPointerDown={toolDown} data-freeze="1" data-ret="1" style={{ position: 'absolute', bottom: 0, left: '3%', animation: 'gg-crab 17s ease-in-out infinite', pointerEvents: 'auto', cursor: 'grab', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
              <img src="/assets/summer/crab.svg" alt="" draggable={false} style={{ width: '46px', display: 'block', animation: 'gg-waddle .55s ease-in-out infinite', pointerEvents: 'none' }} />
            </div>
          </div>
        </>
      )}

      {season === 'autumn' && (
        <>
          <img src="/assets/autumn/maple-01.svg" alt="" style={{ position: 'fixed', top: '5%', left: '-10px', width: '52px', zIndex: 2, pointerEvents: 'none', opacity: 0.92, animation: 'gg-sway 4.6s ease-in-out infinite' }} />
          <img src="/assets/autumn/dragonfly.svg" alt="" style={{ position: 'fixed', top: '20%', right: '12%', width: '70px', zIndex: 2, pointerEvents: 'none', opacity: 0.9, animation: 'gg-fly 9s ease-in-out infinite' }} />
          <img src="/assets/characters/autumn-kitsune.svg" alt="" style={{ position: 'fixed', bottom: safe(8), right: '8px', width: '66px', zIndex: 4, pointerEvents: 'none', animation: 'gg-bob 4s ease-in-out infinite' }} />
          <div onPointerDown={toolDown} data-tool="1" title={L.sweepHint} style={{ position: 'fixed', bottom: '2px', left: '10px', zIndex: 5, cursor: 'grab', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
            <img src="/assets/tools/broom.svg" id="gg-broom" alt="" draggable={false} style={{ width: '62px', display: 'block', pointerEvents: 'none', filter: 'drop-shadow(0 6px 12px rgba(120,80,60,.22))' }} />
          </div>
        </>
      )}

      {season === 'winter' && (
        <>
          <img src="/assets/winter/crystal-01.svg" alt="" style={{ position: 'fixed', top: '7%', right: '-6px', width: '46px', zIndex: 2, pointerEvents: 'none', opacity: 0.7, animation: 'gg-spinslow 26s linear infinite' }} />
          <img src="/assets/characters/winter-bunny.svg" alt="" style={{ position: 'fixed', bottom: safe(6), left: '8px', width: '62px', zIndex: 4, pointerEvents: 'none', animation: 'gg-breathe 3.4s ease-in-out infinite' }} />
          {/* Claims the strip the engine treats as snow so a touch-drag rolls a
              snowball instead of scrolling the page. Tools sit above it. */}
          <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, height: '90px', zIndex: 6, touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }} />
          <div onPointerDown={toolDown} data-tool="1" title={L.digHint} style={{ position: 'fixed', bottom: '4px', right: '10px', zIndex: 7, cursor: 'grab', touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none' }}>
            <img src="/assets/tools/shovel.svg" id="gg-shovel" alt="" draggable={false} style={{ width: '54px', display: 'block', pointerEvents: 'none', filter: 'drop-shadow(0 6px 12px rgba(80,110,150,.28))' }} />
          </div>
          <div onClick={toggleScoop} data-ui="1" title={L.scoopHint}
            style={{
              position: 'fixed', bottom: '6px', right: '72px', zIndex: 7,
              cursor: 'pointer', touchAction: 'manipulation', userSelect: 'none', WebkitUserSelect: 'none',
              padding: '6px', borderRadius: '14px', transition: 'background .25s, box-shadow .25s, transform .25s',
              background: scoopOn ? 'rgba(255,255,255,.92)' : 'transparent',
              boxShadow: scoopOn ? '0 0 0 2px var(--gg-acc), 0 6px 16px rgba(80,110,150,.28)' : 'none',
              transform: scoopOn ? 'scale(1.08)' : 'none',
            }}>
            <img src="/assets/tools/bucket.svg" alt="" draggable={false} style={{ width: '44px', display: 'block', pointerEvents: 'none', filter: 'drop-shadow(0 6px 12px rgba(80,110,150,.28))' }} />
          </div>
          <button onClick={resetSnow}
            style={{
              position: 'fixed', bottom: '10px', left: '50%', transform: 'translateX(-50%)', zIndex: 7,
              height: '30px', padding: '0 16px', border: '1px solid var(--gg-bord)',
              background: 'rgba(255,255,255,.92)', borderRadius: '999px', fontFamily: 'inherit',
              fontSize: '.72rem', fontWeight: 800, color: 'var(--gg-tsoft)', cursor: 'pointer',
              boxShadow: 'var(--gg-sh)',
            }}>
            {L.resetLabel}
          </button>
        </>
      )}
    </>
  );
}
