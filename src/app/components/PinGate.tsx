'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { LANG, type LangKey } from '@/lib/i18n';
import { THEMES, seasonForMonth } from '@/lib/season/themes';
import { TT, type TrackerText } from '@/lib/tracker-text';
import ParticleCanvas from './ParticleCanvas';
import { Tog } from './controls';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'back'];

export default function PinGate({ configured }: { configured: boolean }) {
  const [lang, setLang] = useState<LangKey>('jp');
  const [pin, setPin] = useState('');
  const [msg, setMsg] = useState<keyof TrackerText | null>(configured ? null : 'pinUnset');
  const [busy, setBusy] = useState(false);
  const dotsRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef('');
  const busyRef = useRef(false);

  const season = seasonForMonth(new Date().getMonth());
  const theme = THEMES[season];
  const T = TT[lang];

  useEffect(() => {
    try { if (localStorage.getItem('gg-lang') === 'id') setLang('id'); } catch {}
  }, []);

  const pickLang = (l: LangKey) => {
    setLang(l);
    try { localStorage.setItem('gg-lang', l); } catch {}
  };

  const submit = useCallback(async (value: string) => {
    busyRef.current = true;
    setBusy(true);
    let error: keyof TrackerText = 'pinErr';
    try {
      const res = await fetch('/api/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: value }),
      });
      if (res.ok) { window.location.reload(); return; }
      if (res.status === 401) error = 'wrong';
      else if (res.status === 429) error = 'many';
      else if (res.status === 503) error = 'pinUnset';
    } catch {}
    setMsg(error);
    pinRef.current = '';
    setPin('');
    busyRef.current = false;
    setBusy(false);
    const el = dotsRef.current;
    if (el) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = 'gg-no .4s ease'; }
  }, []);

  const press = useCallback((k: string) => {
    if (busyRef.current || !configured) return;
    const next = k === 'back' ? pinRef.current.slice(0, -1) : (pinRef.current + k).slice(0, 4);
    pinRef.current = next;
    setPin(next);
    setMsg(null);
    if (next.length === 4) void submit(next);
  }, [configured, submit]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('back');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press]);

  const vars = {
    '--gg-bg1': theme.bg1, '--gg-bg2': theme.bg2, '--gg-card': theme.card, '--gg-soft': theme.soft,
    '--gg-text': theme.text, '--gg-tsoft': theme.tsoft, '--gg-acc': theme.acc, '--gg-acc2': theme.acc2,
    '--gg-bord': theme.bord, '--gg-sh': theme.sh,
  } as React.CSSProperties;

  return (
    <main style={{ ...vars, minHeight: '100dvh', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 16px 24px' }}>
      <div style={{ position: 'fixed', inset: 0, background: 'linear-gradient(180deg, var(--gg-bg1), var(--gg-bg2))' }} />
      <ParticleCanvas season={season} density={1} />
      <div className="gg-pin">
        <img src={theme.char} alt="" className="gg-pin-char" />
        <h1>{LANG[lang].title}</h1>
        <p role="status" data-error={msg ? '1' : undefined}>{msg ? T[msg] : T.pin}</p>
        <div ref={dotsRef} className="gg-pin-dots" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => <span key={i} data-on={i < pin.length ? '1' : undefined} />)}
        </div>
        <div className="gg-pin-keys">
          {KEYS.map((k, i) => k === '' ? <span key={i} /> : (
            <button key={i} type="button" disabled={busy || !configured} onClick={() => press(k)} aria-label={k === 'back' ? T.back : k}>
              {k === 'back' ? (
                <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 5h11v14H9l-6-7zM12 9.500l5 5M17 9.500l-5 5" /></svg>
              ) : k}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '18px' }}>
          <Tog left="JP" right="ID" isRight={lang === 'id'} w={72} onL={() => pickLang('jp')} onR={() => pickLang('id')} acc="var(--gg-acc2)" small />
        </div>
      </div>
    </main>
  );
}
