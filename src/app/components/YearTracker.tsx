'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LANG, type LangKey } from '@/lib/i18n';
import type { Role } from '@/lib/pin-auth';
import { TT } from '@/lib/tracker-text';
import { optionLabel, trackerTitle, type Marks, type Tracker, type TrackerOption } from '@/lib/trackers';
import { NBtn } from './controls';
import TrackerEditor from './TrackerEditor';
import TrackerIcon from './TrackerIcon';

type Props = {
  lang: LangKey;
  role: Role;
  isDesktop: boolean;
  pageTog: React.ReactNode;
  langTog: React.ReactNode;
  pinButton: React.ReactNode;
};

const MONTHS = Array.from({ length: 12 }, (_, i) => i);
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const MIN_YEAR = 2020;
const MAX_YEAR = 2099;

const key = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
const parts = (k: string) => k.split('-').map(Number) as [number, number, number];

/** A PIN that stopped working (changed or expired) sends the visitor back to the PIN page. */
export function checkPin(res: Response) {
  if (res.status === 401 || res.status === 403) window.location.reload();
  return res;
}

/** Dark or white, whichever reads better on the square's colour. */
const inkOn = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 165 ? '#2E3A48' : '#fff';
};

function Tick({ size, color }: { size: number; color: string }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ display: 'block', margin: 'auto' }}><path d="M4 10.5l4.200 4.500L16 5.500" /></svg>
  );
}

export default function YearTracker({ lang, role, isDesktop, pageTog, langTog, pinButton }: Props) {
  const L = LANG[lang];
  const T = TT[lang];
  const admin = role === 'admin';

  const now = new Date();
  const today = key(now.getFullYear(), now.getMonth(), now.getDate());

  const [year, setYear] = useState(now.getFullYear());
  const [sel, setSel] = useState(today);
  const [trackers, setTrackers] = useState<Tracker[] | null>(null);
  const [marks, setMarks] = useState<Marks>({});
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'err'>('loading');
  const [saveErr, setSaveErr] = useState(false);
  const [editing, setEditing] = useState<'new' | Tracker | null>(null);
  const [reload, setReload] = useState(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    try { setActiveId(localStorage.getItem('gg-tracker')); } catch {}
  }, []);

  useEffect(() => {
    let stale = false;
    setStatus('loading');
    setMarks({});
    fetch(`/api/trackers?year=${year}`, { cache: 'no-store' })
      .then((r) => checkPin(r).json())
      .then((d) => {
        if (stale) return;
        if (!d.ok) throw new Error(d.error);
        setTrackers(d.trackers);
        setMarks(d.marks);
        setStatus('ok');
      })
      .catch(() => { if (!stale) setStatus('err'); });
    return () => { stale = true; };
  }, [year, reload]);

  const tracker = trackers?.find((t) => t.id === activeId) ?? trackers?.[0] ?? null;
  const check = tracker?.kind === 'check';
  const nameOf = (o: TrackerOption) => (check && tracker ? trackerTitle(tracker, lang) : optionLabel(tracker?.id ?? '', o, lang));
  const emptyText = check ? T.unchecked : T.empty;
  const trackerMarks = useMemo(() => (tracker && marks[tracker.id]) || {}, [tracker, marks]);

  const colorOf = useMemo(
    () => Object.fromEntries((tracker?.options ?? []).map((o) => [o.id, o.color])) as Record<string, string | undefined>,
    [tracker],
  );
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const v of Object.values(trackerMarks)) c[v] = (c[v] ?? 0) + 1;
    return c;
  }, [trackerMarks]);

  const pickTracker = (id: string) => {
    setActiveId(id);
    setSaveErr(false);
    try { localStorage.setItem('gg-tracker', id); } catch {}
  };

  const goYear = (y: number) => {
    if (y < MIN_YEAR || y > MAX_YEAR || y === year) return;
    const [, m, d] = parts(sel);
    setYear(y);
    setSel(key(y, m - 1, Math.min(d, daysIn(y, m - 1))));
  };

  const goDate = (y: number, m: number, d: number) => {
    const date = new Date(y, m, d);
    if (date.getFullYear() < MIN_YEAR || date.getFullYear() > MAX_YEAR) return;
    setYear(date.getFullYear());
    setSel(key(date.getFullYear(), date.getMonth(), date.getDate()));
  };

  const [selY, selM, selD] = parts(sel);
  const stepDay = (n: number) => goDate(selY, selM - 1, selD + n);

  const onGridKey = (e: React.KeyboardEvent) => {
    const step = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
    if (!step) return;
    e.preventDefault();
    let y = selY, m = selM - 1, d = selD;
    if (step[0]) {
      const t = new Date(y, m + step[0], 1);
      y = t.getFullYear(); m = t.getMonth(); d = Math.min(d, daysIn(y, m));
    } else {
      const t = new Date(y, m, d + step[1]);
      y = t.getFullYear(); m = t.getMonth(); d = t.getDate();
    }
    if (y !== year) return;
    setSel(key(y, m, d));
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-d="${key(y, m, d)}"]`)?.focus();
  };

  const mark = useCallback((trackerId: string, date: string, optionId: string | null, before: string | undefined) => {
    const put = (v: string | null | undefined) => setMarks((all) => {
      const sheet = { ...all[trackerId] };
      if (v) sheet[date] = v; else delete sheet[date];
      return { ...all, [trackerId]: sheet };
    });
    put(optionId);
    setSaveErr(false);
    // One request at a time, so quick changes to a day are stored in the order they were tapped.
    queue.current = queue.current.then(async () => {
      try {
        const res = checkPin(await fetch('/api/trackers/marks', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ trackerId, date, optionId }),
        }));
        if (!res.ok) throw new Error(String(res.status));
      } catch {
        put(before);
        setSaveErr(true);
      }
    });
  }, []);

  const onSaved = (t: Tracker) => {
    setTrackers((list) => (list?.some((x) => x.id === t.id) ? list.map((x) => (x.id === t.id ? t : x)) : [...(list ?? []), t]));
    pickTracker(t.id);
    setEditing(null);
  };
  const onDeleted = (id: string) => {
    setTrackers((list) => list?.filter((x) => x.id !== id) ?? null);
    setEditing(null);
  };

  const current = trackerMarks[sel];
  const currentOption = tracker?.options.find((o) => o.id === current);
  const dateText = L.fmtDate(selM - 1, selD, L.wd[new Date(selY, selM - 1, selD).getDay()]);
  const ready = status === 'ok';

  const panel = tracker && (
    <section className="gg-year-panel" aria-label={dateText}>
      <div className="gg-year-day">
        <button type="button" onClick={() => stepDay(-1)} aria-label={T.prevDay}>‹</button>
        <div>
          <strong>{dateText}</strong>
          <span>{saveErr ? T.saveErr : !ready ? T.loading : currentOption ? nameOf(currentOption) : emptyText}</span>
        </div>
        <button type="button" onClick={() => stepDay(1)} aria-label={T.nextDay}>›</button>
      </div>
      <ul className="gg-year-options" data-check={check ? '1' : undefined}>
        {tracker.options.map((o) => {
          const on = current === o.id;
          const inner = (
            <>
              <i style={{ background: check && !on ? '#fff' : o.color }}>{check && on && <Tick size={22} color={inkOn(o.color)} />}</i>
              <span>{nameOf(o)}</span>
              <b>{counts[o.id] ?? 0}</b>
            </>
          );
          return (
            <li key={o.id}>
              {admin ? (
                <button type="button" aria-pressed={on} disabled={!ready} onClick={() => mark(tracker.id, sel, on ? null : o.id, current)}>{inner}</button>
              ) : <div data-on={on ? '1' : undefined}>{inner}</div>}
            </li>
          );
        })}
      </ul>
      {isDesktop && (
        <div className="gg-year-pic">
          {admin && !check && currentOption ? <button type="button" className="gg-link" onClick={() => mark(tracker.id, sel, null, current)}>{T.clear}</button> : <span />}
          <TrackerIcon name={tracker.icon} size={84} />
        </div>
      )}
    </section>
  );

  return (
    <div className="gg-year" data-desktop={isDesktop ? '1' : undefined}>
      <header style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '12px' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ margin: 0, fontSize: 'clamp(1.12rem,4.4vw,1.36rem)', fontWeight: 900, letterSpacing: '.02em', lineHeight: 1.3, color: 'var(--gg-text)' }}>{L.title}</h1>
          <p style={{ margin: '3px 0 0', fontSize: '.86rem', fontWeight: 600, color: 'var(--gg-tsoft)' }}>{T.sub}</p>
        </div>
        {pageTog}
      </header>

      <nav style={{ display: 'flex', alignItems: 'center', gap: isDesktop ? '7px' : '4px', marginBottom: '14px' }}>
        <NBtn onClick={() => goYear(year - 1)} label="‹" small={!isDesktop} title={T.prevYear} />
        <span style={{ minWidth: isDesktop ? '66px' : '48px', textAlign: 'center', fontSize: isDesktop ? '1.1rem' : '.95rem', fontWeight: 900, color: 'var(--gg-text)' }}>{year}</span>
        <NBtn onClick={() => goYear(year + 1)} label="›" small={!isDesktop} title={T.nextYear} />
        <NBtn onClick={() => goDate(now.getFullYear(), now.getMonth(), now.getDate())} label={L.today} wide small={!isDesktop} />
        <div style={{ flex: 1 }} />
        {langTog}
      </nav>

      {status === 'err' && (
        <p role="alert" style={{ margin: '0 0 12px', fontSize: '.86rem', fontWeight: 700, color: 'var(--gg-text)' }}>
          {T.loadErr} <button type="button" className="gg-link" onClick={() => setReload((n) => n + 1)}>{T.retry}</button>
        </p>
      )}
      {!trackers && status === 'loading' && <p style={{ fontSize: '.86rem', fontWeight: 700, color: 'var(--gg-tsoft)' }}>{T.loading}</p>}

      {trackers && (
        <div className="gg-year-body">
          <div style={{ minWidth: 0 }}>
            <div className="gg-year-tabs" role="group" aria-label={T.tabs}>
              {trackers.map((t) => (
                <button key={t.id} type="button" aria-pressed={t.id === tracker?.id} onClick={() => pickTracker(t.id)}>{trackerTitle(t, lang)}</button>
              ))}
              {admin && <button type="button" className="gg-year-add" onClick={() => setEditing('new')}>{T.add}</button>}
            </div>
            <div className="gg-year-sheet">
              {tracker ? (
                <>
                  <div className="gg-year-title">
                    {!isDesktop && <TrackerIcon name={tracker.icon} size={30} />}
                    <h2>{trackerTitle(tracker, lang)}</h2>
                    {admin && <button type="button" className="gg-link" onClick={() => setEditing(tracker)}>{T.edit}</button>}
                  </div>
                  <div className="gg-year-grid" onKeyDown={onGridKey} aria-busy={!ready}>
                    <span />
                    {MONTHS.map((m) => <span key={m} className="gg-year-head" data-now={today.startsWith(key(year, m, 1).slice(0, 8)) ? '1' : undefined}>{m + 1}</span>)}
                    {DAYS.map((d) => [
                      <span key={d} className="gg-year-num">{d}</span>,
                      ...MONTHS.map((m) => {
                        if (d > daysIn(year, m)) return <span key={`${d}-${m}`} className="gg-year-no" aria-hidden="true">×</span>;
                        const k = key(year, m, d);
                        const opt = tracker.options.find((o) => o.id === trackerMarks[k]);
                        return (
                          <button
                            key={`${d}-${m}`} type="button" data-d={k} tabIndex={k === sel ? 0 : -1}
                            data-today={k === today && !(check && opt) ? '1' : undefined} aria-pressed={k === sel}
                            aria-label={`${L.fmtDate(m, d, L.wd[new Date(year, m, d).getDay()])}, ${opt ? nameOf(opt) : emptyText}`}
                            onClick={() => setSel(k)} style={{ background: colorOf[trackerMarks[k]] }}
                          >
                            {check && opt && <Tick size={15} color={inkOn(opt.color)} />}
                          </button>
                        );
                      }),
                    ])}
                  </div>
                </>
              ) : <p style={{ margin: 0, padding: '28px 0', textAlign: 'center', fontWeight: 700, color: 'var(--gg-tsoft)' }}>{T.none}</p>}
            </div>
          </div>
          {panel}
        </div>
      )}
      <footer style={{ textAlign: 'center', marginTop: '14px' }}>{pinButton}</footer>

      {editing && (
        <TrackerEditor key={editing === 'new' ? 'new' : editing.id} tracker={editing === 'new' ? null : editing} lang={lang} onClose={() => setEditing(null)} onSaved={onSaved} onDeleted={onDeleted} />
      )}
    </div>
  );
}
