'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import type { ScheduleDTO } from '@/lib/schedule-service';
import type { SeasonKey } from '@/lib/season/themes';
import { THEMES, seasonForMonth } from '@/lib/season/themes';
import { shiftColors, isPaidLeave } from '@/lib/season/shift-palette';
import { gomiColors, gomiForDate, type GomiKind } from '@/lib/season/gomi-palette';
import { LANG, type LangKey } from '@/lib/i18n';
import { wxInfo, type DailyWx, type HourlySlot } from '@/lib/weather';
import SeasonDecorations from './SeasonDecorations';
import ParticleCanvas from './ParticleCanvas';
import YearTracker from './YearTracker';
import { DayTrackers, ShiftEdit } from './DayEdit';
import { NBtn, Tog } from './controls';
import { useTrackers } from './useTrackers';
import type { Role } from '@/lib/pin-auth';
import { TT } from '@/lib/tracker-text';

type Props = {
  initialYear: number;
  initialMonth: number;
  initialSchedules: ScheduleDTO[];
  role: Role;
};

type ViewMode = 'shift' | 'gomi';
type Page = 'month' | 'year';

export default function ScheduleCalendar({ initialYear, initialMonth, initialSchedules, role }: Props) {
  const [year, setYear] = useState(initialYear);
  const [month, setMonth] = useState(initialMonth - 1);
  const [schedules, setSchedules] = useState<ScheduleDTO[]>(initialSchedules);
  const [, setLoading] = useState(false);
  const [seasonOverride] = useState<'auto' | SeasonKey>('auto');
  const [mode, setMode] = useState<ViewMode>('shift');
  const [page, setPage] = useState<Page>('month');
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [lang, setLang] = useState<LangKey>('jp');
  const [vw, setVw] = useState(1200);
  const [layoutPref] = useState<'auto' | 'mobile' | 'desktop'>('auto');
  const [density] = useState(1);
  const [showDecor] = useState(true);

  const [wxDaily, setWxDaily] = useState<Record<string, DailyWx>>({});
  const [wxCur, setWxCur] = useState<{ temp: number; code: number } | null>(null);
  const [wxStatus, setWxStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');
  const [wxOpen, setWxOpen] = useState(false);
  const [wxFull, setWxFull] = useState<{ temp: number; apparentTemp: number; humidity: number; weatherCode: number; windSpeed: number; precipitation: number; sunrise: string; sunset: string; uv: number | null; hours: HourlySlot[] } | null>(null);
  const [wxFullStatus, setWxFullStatus] = useState<'idle' | 'loading' | 'ok' | 'err'>('idle');

  const gridRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const charRef = useRef<HTMLImageElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const fetchedRef = useRef<Set<string>>(new Set());
  const wxFetchedRef = useRef(false);
  const wxFullFetchedRef = useRef(false);

  const trackerData = useTrackers(page === 'month' ? year : null);
  const monthRef = useRef('');
  const monthKey = `${year}-${String(month + 1).padStart(2, '0')}-`;
  monthRef.current = monthKey;

  const seasonKey: SeasonKey = seasonOverride === 'auto' ? seasonForMonth(month) : seasonOverride;
  const theme = THEMES[seasonKey];
  const L = LANG[lang];
  const T = TT[lang];
  const isDesktop = layoutPref === 'desktop' || (layoutPref === 'auto' && vw >= 920);
  const narrow = !isDesktop && vw < 380;

  useEffect(() => {
    try {
      const sl = localStorage.getItem('gg-lang');
      if (sl === 'id' || sl === 'jp') setLang(sl);
      void localStorage.getItem('gg-season');
      const sm = localStorage.getItem('gg-mode');
      if (sm === 'shift' || sm === 'gomi') setMode(sm);
      if (localStorage.getItem('gg-page') === 'year') setPage('year');
    } catch {}
  }, []);

  const changePin = useCallback(async () => {
    const res = await fetch('/api/pin', { method: 'DELETE' }).catch(() => null);
    if (res?.ok) window.location.reload();
  }, []);

  const persist = useCallback((key: string, val: string) => {
    try { localStorage.setItem(key, val); } catch {}
  }, []);

  useEffect(() => {
    const onResize = () => setVw(window.innerWidth);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const key = `${year}-${month}`;
    if (fetchedRef.current.has(key)) return;
    fetchedRef.current.add(key);
    if (year === initialYear && month === initialMonth - 1 && schedules.length > 0) return;
    setLoading(true);
    fetch(`/api/schedules?year=${year}&month=${month + 1}`)
      .then(r => r.json())
      .then(data => { if (data.ok && monthRef.current === `${data.year}-${String(data.month).padStart(2, '0')}-`) setSchedules(data.schedules); setLoading(false); })
      .catch(() => setLoading(false));
  }, [year, month, initialYear, initialMonth, schedules.length]);

  // Flaky mobile networks were leaving the header chip stuck on its placeholder,
  // so retry a couple of times before surfacing an error.
  const loadWx = useCallback((attempt = 0): Promise<void> => {
    if (attempt === 0) {
      if (wxFetchedRef.current) return Promise.resolve();
      wxFetchedRef.current = true;
      setWxStatus('loading');
    }
    return fetch('/api/weather?kind=daily', { cache: 'no-store' })
      .then(r => r.json())
      .then(res => {
        const j = res?.data;
        if (!res?.ok || !j?.daily) throw new Error('weather payload missing');
        const D = j.daily;
        const map: Record<string, DailyWx> = {};
        (D.time || []).forEach((t: string, i: number) => {
          map[t] = {
            code: (D.weather_code || [])[i] ?? 0,
            tx: (D.temperature_2m_max || [])[i],
            tn: (D.temperature_2m_min || [])[i],
            pop: (D.precipitation_probability_max || [])[i] ?? null,
          };
        });
        setWxDaily(map);
        const cur = j.current;
        if (cur && typeof cur.temperature_2m === 'number') {
          setWxCur({ temp: cur.temperature_2m, code: cur.weather_code ?? 0 });
        } else {
          // No live reading in the payload — fall back to today's forecast so
          // the chip still shows a temperature rather than a dash.
          const first = (D.time || [])[0];
          const d = first ? map[first] : undefined;
          if (d && typeof d.tx === 'number') setWxCur({ temp: d.tx, code: d.code });
        }
        setWxStatus('ok');
      })
      .catch(() => {
        if (attempt >= 2) {
          wxFetchedRef.current = false; // let a tap on the chip try again
          setWxStatus('err');
          return;
        }
        return new Promise<void>(r => setTimeout(r, 1200 * (attempt + 1))).then(() =>
          loadWx(attempt + 1),
        );
      });
  }, []);

  useEffect(() => { void loadWx(); }, [loadWx]);

  const fetchWxFull = useCallback(() => {
    if (wxFullFetchedRef.current) return;
    wxFullFetchedRef.current = true;
    setWxFullStatus('loading');
    fetch('/api/weather?kind=current')
      .then(r => r.json())
      .then(res => {
        const j = res?.data;
        if (res?.ok && j?.current) {
          const H = j.hourly || {};
          const times: string[] = H.time || [];
          // Times come back in Asia/Tokyo without an offset, so comparing via
          // `new Date()` would use the viewer's zone. current.time is the same
          // clock, so a lexicographic ISO compare stays correct anywhere.
          const nowTokyo: string = j.current.time || '';
          const hours: HourlySlot[] = [];
          let i0 = times.findIndex((tt: string) => tt >= nowTokyo);
          if (i0 < 0) i0 = 0;
          for (let i = i0; i < times.length && hours.length < 8; i += 2) {
            const [, col] = wxInfo((H.weather_code || [])[i]);
            hours.push({ hh: times[i].slice(11, 13), temp: Math.round((H.temperature_2m || [])[i]) + '°', pop: ((H.precipitation_probability || [])[i] ?? 0) + '%', col });
          }
          const D = j.daily || {};
          setWxFull({
            temp: j.current.temperature_2m, apparentTemp: j.current.apparent_temperature,
            humidity: j.current.relative_humidity_2m, weatherCode: j.current.weather_code,
            windSpeed: j.current.wind_speed_10m, precipitation: j.current.precipitation ?? 0,
            sunrise: ((D.sunrise && D.sunrise[0]) || '').slice(11, 16),
            sunset: ((D.sunset && D.sunset[0]) || '').slice(11, 16),
            uv: (D.uv_index_max || [])[0] ?? null, hours,
          });
          setWxFullStatus('ok');
        } else { setWxFullStatus('err'); }
      })
      .catch(() => { wxFullFetchedRef.current = false; setWxFullStatus('err'); });
  }, []);

  const retrigger = useCallback((el: HTMLElement | null, anim: string) => {
    if (!el) return;
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = anim;
  }, []);

  const navFx = useCallback((dir: number) => {
    setTimeout(() => {
      const a = dir < 0 ? 'gg-gridL .65s cubic-bezier(.25,.6,.3,1) both' : dir > 0 ? 'gg-gridR .65s cubic-bezier(.25,.6,.3,1) both' : 'gg-fadeslide .5s ease both';
      retrigger(gridRef.current, a);
      retrigger(labelRef.current, 'gg-fadeslide .55s ease both');
    }, 0);
  }, [retrigger]);

  const popFx = useCallback(() => {
    setTimeout(() => {
      retrigger(charRef.current, 'gg-charin .5s cubic-bezier(.34,1.45,.5,1) both');
      retrigger(badgeRef.current, 'gg-badgein .5s cubic-bezier(.34,1.5,.5,1) .1s both');
    }, 30);
  }, [retrigger]);

  const prevMonth = useCallback(() => {
    setMonth(m => { if (m === 0) { setYear(y => y - 1); return 11; } return m - 1; });
    setSelectedDay(null);
    fetchedRef.current.clear();
    navFx(-1);
  }, [navFx]);

  const nextMonth = useCallback(() => {
    setMonth(m => { if (m === 11) { setYear(y => y + 1); return 0; } return m + 1; });
    setSelectedDay(null);
    fetchedRef.current.clear();
    navFx(1);
  }, [navFx]);

  const goToday = useCallback(() => {
    const n = new Date();
    setYear(n.getFullYear());
    setMonth(n.getMonth());
    setSelectedDay(null);
    fetchedRef.current.clear();
    navFx(0);
  }, [navFx]);

  const openDay = useCallback((d: number) => {
    setSelectedDay(d);
    popFx();
  }, [popFx]);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    let x0 = 0, y0 = 0, t0 = 0;
    const onStart = (e: TouchEvent) => { const t = e.changedTouches[0]; x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); };
    const onEnd = (e: TouchEvent) => { const t = e.changedTouches[0]; const dx = t.clientX - x0, dy = t.clientY - y0; if (Date.now() - t0 < 600 && Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) nextMonth(); else prevMonth(); } };
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchend', onEnd, { passive: true });
    return () => { el.removeEventListener('touchstart', onStart); el.removeEventListener('touchend', onEnd); };
  }, [nextMonth, prevMonth, page]);

  const scheduleMap = useMemo(() => {
    const map: Record<number, ScheduleDTO> = {};
    // The previous month stays in state until the next one has loaded.
    for (const s of schedules) if (s.date.startsWith(monthKey)) map[parseInt(s.date.slice(8, 10), 10)] = s;
    return map;
  }, [schedules, monthKey]);

  const onShiftSaved = useCallback((row: ScheduleDTO) => {
    setSchedules((list) => [...list.filter((s) => s.date !== row.date), row]);
  }, []);

  const startDow = new Date(year, month, 1).getDay();
  const dim = new Date(year, month + 1, 0).getDate();
  const now = new Date();
  const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
  const todayDate = now.getDate();
  const cellH = isDesktop ? '72px' : '56px';
  const detailDay = selectedDay ?? (isCurrentMonth ? todayDate : 1);
  const detailDate = new Date(year, month, detailDay);
  const detailSchedule = scheduleMap[detailDay];

  const pad2 = (x: number) => String(x).padStart(2, '0');
  const detailWxKey = `${year}-${pad2(month + 1)}-${pad2(detailDay)}`;
  const detailWx = wxDaily[detailWxKey];
  const todayWxKey = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  const todayWx = wxDaily[todayWxKey];

  const rootVars: React.CSSProperties = {
    '--gg-bg1': theme.bg1, '--gg-bg2': theme.bg2, '--gg-card': theme.card,
    '--gg-soft': theme.soft, '--gg-text': theme.text, '--gg-tsoft': theme.tsoft,
    '--gg-acc': theme.acc, '--gg-acc2': theme.acc2, '--gg-bord': theme.bord, '--gg-sh': theme.sh,
    minHeight: '100dvh', position: 'relative',
  } as React.CSSProperties;

  const detailGomi = gomiForDate(detailDate);
  const detailGomiColors = detailGomi ? gomiColors(seasonKey, detailGomi.kind) : null;

  let wxText = '', wxDotColor: string | null = null, wxTemp = '', wxPop = '';
  if (detailWx) {
    const [wk, col] = wxInfo(detailWx.code);
    wxText = L.wxLabels[wk] || wk; wxDotColor = col;
    wxTemp = Math.round(detailWx.tx) + '° / ' + Math.round(detailWx.tn) + '°';
    if (detailWx.pop != null) wxPop = L.rain + ' ' + detailWx.pop + '%';
  } else if (wxStatus === 'loading') wxText = L.loading;
  else if (wxStatus === 'err') wxText = L.err;
  else { const dd = new Date(year, month, detailDay); const t0n = new Date(); t0n.setHours(0, 0, 0, 0); wxText = dd < t0n ? L.past : L.unknown; }

  let chipText = wxStatus === 'err' ? '↻' : '…';
  let chipDotColor: string | null = null;
  if (wxCur) {
    const [, ccol] = wxInfo(wxCur.code);
    chipDotColor = ccol; chipText = Math.round(wxCur.temp) + '°';
    if (todayWx?.pop != null) chipText += '・' + (lang === 'id' ? '' : L.rain + ' ') + todayWx.pop + '%';
  }


  let wxPopTemp = '…', wxPopCond = L.loading, wxPopDotColor: string | null = null;
  let wxRows: Array<{ k: string; v: string }> = [], wxHours: HourlySlot[] = [];
  if (wxFull) {
    const [wk2, col2] = wxInfo(wxFull.weatherCode);
    wxPopTemp = Math.round(wxFull.temp) + '°'; wxPopCond = L.wxLabels[wk2] || wk2; wxPopDotColor = col2;
    wxRows = [
      { k: L.feels, v: Math.round(wxFull.apparentTemp) + '°' }, { k: L.hum, v: wxFull.humidity + '%' },
      { k: L.wind, v: Math.round(wxFull.windSpeed) + ' km/h' }, { k: L.precip, v: (wxFull.precipitation ?? 0) + ' mm' },
      { k: L.uv, v: wxFull.uv != null ? String(Math.round(wxFull.uv)) : '–' },
      { k: L.sun, v: wxFull.sunrise + ' / ' + wxFull.sunset },
    ];
    wxHours = wxFull.hours;
  } else if (wxFullStatus === 'err') wxPopCond = L.err;

  const detailSc = detailSchedule ? shiftColors(seasonKey, detailSchedule.shiftId) : null;
  const detailShiftLabel = detailSchedule ? (L.shift[detailSchedule.shiftId]?.[1] ?? detailSchedule.shiftJp) : '';
  const detailTimeStr = detailSchedule
    ? (detailSchedule.shiftId === 'off' || detailSchedule.shiftId === 'paid_leave' ? L.offMsg
        : detailSchedule.timeStart && detailSchedule.timeEnd ? L.fmtShift(detailSchedule.timeStart.slice(0, 5) + ' – ' + detailSchedule.timeEnd.slice(0, 5)) : '')
    : '';

  const legendItems = [
    { id: 'day', label: L.shift.day[1], time: '09:00 – 17:30' },
    { id: 'night_in', label: L.shift.night_in[1], time: '16:30 – 00:00' },
    { id: 'night_out', label: L.shift.night_out[1], time: '00:00 – 09:30' },
    { id: 'off', label: L.shift.off[1], time: L.legendOff },
    { id: 'paid_leave', label: L.shift.paid_leave[1], time: L.legendOff },
  ];

  const pageTog = (
    <Tog left={T.month} right={T.year} isRight={page === 'year'} w={isDesktop ? 130 : 104} onL={() => { setPage('month'); persist('gg-page', 'month'); }} onR={() => { setPage('year'); persist('gg-page', 'year'); }} acc="var(--gg-acc)" small={!isDesktop} />
  );
  const langTog = (
    <Tog left="JP" right="ID" isRight={lang === 'id'} w={isDesktop ? 84 : narrow ? 48 : 54} onL={() => { setLang('jp'); persist('gg-lang', 'jp'); }} onR={() => { setLang('id'); persist('gg-lang', 'id'); }} acc="var(--gg-acc2)" small={!isDesktop} />
  );
  const pinButton = (
    <p style={{ margin: '8px 0 0', fontSize: '.78rem', fontWeight: 700, color: 'var(--gg-tsoft)' }}>
      {role === 'admin' ? T.asAdmin : T.asViewer} <button type="button" className="gg-link" onClick={changePin}>{T.changePin}</button>
    </p>
  );
  const shiftEdit = role === 'admin' && (
    <ShiftEdit key={`s${detailWxKey}`} date={detailWxKey} current={detailSchedule?.shiftId} lang={lang} seasonKey={seasonKey} onSaved={onShiftSaved} />
  );
  const dayTrackers = <DayTrackers key={`t${detailWxKey}`} date={detailWxKey} lang={lang} role={role} data={trackerData} />;

  return (
    <div style={rootVars}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, background: 'linear-gradient(180deg, var(--gg-bg1) 0%, var(--gg-bg2) 100%)', transition: '--gg-bg1 1.1s ease, --gg-bg2 1.1s ease' }} />
      <ParticleCanvas season={seasonKey} density={density} />
      {/* The draggable props sit over the bottom of the screen, where the year grid needs taps. */}
      {showDecor && page === 'month' && <SeasonDecorations season={seasonKey} lang={lang} />}

      {page === 'year' ? (
        <YearTracker lang={lang} role={role} isDesktop={isDesktop} pageTog={pageTog} langTog={langTog} pinButton={pinButton} />
      ) : (
      <div style={{ position: 'relative', zIndex: 3, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'flex-start', gap: '20px', maxWidth: '948px', margin: '0 auto', padding: 'calc(env(safe-area-inset-top,0px) + 16px) 14px calc(env(safe-area-inset-bottom,0px) + 84px)' }}>
        <div style={{ flex: '1 1 340px', maxWidth: '552px', minWidth: 0 }}>
          <header style={{ marginBottom: '12px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h1 style={{ margin: 0, fontSize: 'clamp(1.12rem,4.4vw,1.36rem)', fontWeight: 900, letterSpacing: '.02em', color: 'var(--gg-text)', lineHeight: 1.3, transition: 'color .6s ease' }}>{L.title}</h1>
              <p ref={labelRef} style={{ margin: '3px 0 0', fontSize: '.86rem', fontWeight: 600, color: 'var(--gg-tsoft)', transition: 'color .6s ease' }}>
                {L.fmtMonth(year, month)} · <span style={{ color: 'var(--gg-acc)', transition: 'color .6s ease' }}>{L.seasonTag[seasonKey]}</span>
              </p>
            </div>
            {pageTog}
          </header>

          {/* Single row on phones. The chip carries the full "30°・51%", so the
              rest shrinks another notch below 380px to keep it on one line. */}
          <nav style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: isDesktop ? '7px' : narrow ? '2px' : '3px', marginBottom: '14px' }}>
            <NBtn onClick={prevMonth} label="‹" small={!isDesktop} narrow={narrow} />
            <NBtn onClick={goToday} label={L.today} wide small={!isDesktop} narrow={narrow} />
            <NBtn onClick={nextMonth} label="›" small={!isDesktop} narrow={narrow} />
            <button onClick={() => { if (wxStatus === 'err') { void loadWx(); return; } setWxOpen(true); fetchWxFull(); }} style={{ height: isDesktop ? '38px' : '30px', padding: isDesktop ? '0 12px' : narrow ? '0 6px' : '0 7px', border: '1px solid var(--gg-bord)', background: 'rgba(255,255,255,.9)', borderRadius: isDesktop ? '13px' : '10px', boxShadow: 'var(--gg-sh)', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: '4px', fontSize: isDesktop ? '.78rem' : narrow ? '.64rem' : '.68rem', fontWeight: 800, color: 'var(--gg-text)', transition: 'border-color .6s, box-shadow .6s', whiteSpace: 'nowrap', flex: '0 0 auto' }}>
              {chipDotColor && <span style={{ width: isDesktop ? '10px' : '7px', height: isDesktop ? '10px' : '7px', borderRadius: '50%', background: chipDotColor, flex: '0 0 auto', transition: 'background .5s' }} />}
              {chipText}
            </button>
            <div style={{ flex: '1 1 0', minWidth: 0 }} />
            {langTog}
            <Tog left={L.modeShift} right={L.modeGomi} isRight={mode === 'gomi'} w={isDesktop ? 150 : narrow ? 84 : 92} onL={() => { setMode('shift'); persist('gg-mode', 'shift'); }} onR={() => { setMode('gomi'); persist('gg-mode', 'gomi'); }} acc="var(--gg-acc)" small={!isDesktop} />
          </nav>

          <div ref={cardRef} style={{ position: 'relative' }}>
            <div style={{ background: 'var(--gg-card)', backdropFilter: 'blur(9px) saturate(1.06)', WebkitBackdropFilter: 'blur(9px) saturate(1.06)', borderRadius: '20px', boxShadow: 'var(--gg-sh)', border: '1px solid var(--gg-bord)', overflow: 'hidden', transition: 'box-shadow .6s, border-color .6s, background .6s' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', background: 'rgba(255,255,255,.42)', padding: '9px 0', fontSize: '.75rem', fontWeight: 700, color: 'var(--gg-tsoft)', textAlign: 'center', borderBottom: '1px solid var(--gg-bord)', transition: 'border-color .6s' }}>
                {L.wd.map((w, i) => <span key={i} style={{ color: i === 0 ? '#F27BA4' : i === 6 ? '#5BA3E8' : 'inherit' }}>{w}</span>)}
              </div>
              <div ref={gridRef} style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: '1px', background: 'var(--gg-bord)', padding: '1px', transition: 'background .6s' }}>
                {Array.from({ length: startDow }, (_, i) => (
                  <div key={`b${i}`} style={{ minHeight: cellH, background: 'rgba(255,255,255,.4)', animation: 'gg-cellin .4s ease both', animationDelay: `${i * 9}ms` }}><div style={{ opacity: 0 }}>&nbsp;</div></div>
                ))}
                {Array.from({ length: dim }, (_, i) => {
                  const d = i + 1, date = new Date(year, month, d), dow = date.getDay();
                  const isToday = isCurrentMonth && d === todayDate, isSel = selectedDay === d;
                  const sched = scheduleMap[d];
                  const idx = startDow + i;
                  let badge = '', badgeBg = '', badgeCol = '', ulCol = '', timeS = '', showUl = false, isPL = false;
                  if (mode === 'shift' && sched) {
                    const [bg, tc, ul] = shiftColors(seasonKey, sched.shiftId);
                    badge = L.shift[sched.shiftId]?.[0] ?? ''; badgeBg = bg; badgeCol = tc; ulCol = ul;
                    showUl = sched.shiftId !== 'off' && sched.shiftId !== 'paid_leave';
                    isPL = isPaidLeave(sched.shiftId);
                    if (sched.timeStart && sched.timeEnd) timeS = sched.timeStart.slice(0, 5) + '–' + sched.timeEnd.slice(0, 5);
                  } else if (mode === 'gomi') {
                    const g = gomiForDate(date);
                    if (g) { const [bg, tc, ul] = gomiColors(seasonKey, g.kind); badge = L.gomi[g.kind]?.[0] ?? ''; badgeBg = bg; badgeCol = tc; ulCol = ul; showUl = true; }
                  }
                  return (
                    <div key={d} onClick={() => openDay(d)} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', padding: isDesktop ? '8px 2px 6px' : '6px 2px 5px', minHeight: cellH, cursor: 'pointer', background: isSel || isToday ? 'var(--gg-soft)' : 'rgba(255,255,255,.9)', transition: 'background .3s', animation: 'gg-cellin .4s ease both', animationDelay: `${idx * 9}ms`, outline: isToday ? '2px solid var(--gg-acc)' : 'none', outlineOffset: isToday ? '-2px' : undefined }}>
                      <div style={{ fontSize: isDesktop ? '.9rem' : '.82rem', fontWeight: 700, lineHeight: 1, color: dow === 0 ? '#F27BA4' : dow === 6 ? '#5BA3E8' : 'var(--gg-text)' }}>{d}</div>
                      {badge && <div style={{ fontSize: isDesktop ? '.68rem' : '.62rem', fontWeight: 800, padding: '1px 7px', borderRadius: '7px', lineHeight: 1.35, background: badgeBg, color: badgeCol, transition: 'background .5s, color .5s', marginTop: mode === 'gomi' ? '2px' : undefined, boxShadow: isPL ? 'inset 0 0 0 1px var(--gg-acc)' : undefined }}>{badge}</div>}
                      {timeS && <div style={{ fontSize: isDesktop ? '.58rem' : '.5rem', fontWeight: 700, color: 'var(--gg-tsoft)', letterSpacing: '-.03em' }}>{timeS}</div>}
                      {showUl && <div style={{ marginTop: 'auto', width: '62%', height: '3px', borderRadius: '2px', background: ulCol, opacity: mode === 'gomi' ? 0.85 : 1, transition: 'background .5s' }} />}
                    </div>
                  );
                })}
                {Array.from({ length: (7 - (startDow + dim) % 7) % 7 }, (_, i) => (
                  <div key={`t${i}`} style={{ minHeight: cellH, background: 'rgba(255,255,255,.4)' }}><div style={{ opacity: 0 }}>&nbsp;</div></div>
                ))}
              </div>
            </div>
          </div>
          <footer style={{ textAlign: 'center', marginTop: '18px', fontSize: '.74rem', color: 'var(--gg-tsoft)', opacity: 0.9, transition: 'color .6s' }}>{L.footer}{pinButton}</footer>
        </div>

        {isDesktop && (
          <aside style={{ flex: '0 0 288px', marginTop: '74px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <DCard theme={theme} seasonKey={seasonKey} L={L} year={year} month={month} day={detailDay} schedule={detailSchedule} sc={detailSc} shiftLabel={detailShiftLabel} timeStr={detailTimeStr} gomi={detailGomi} gc={detailGomiColors} wxText={wxText} wxDotColor={wxDotColor} wxTemp={wxTemp} wxPop={wxPop} charRef={charRef} badgeRef={badgeRef} shiftEdit={shiftEdit} dayTrackers={dayTrackers} />
            <div style={{ background: 'var(--gg-card)', backdropFilter: 'blur(9px)', WebkitBackdropFilter: 'blur(9px)', borderRadius: '20px', border: '1px solid var(--gg-bord)', boxShadow: 'var(--gg-sh)', padding: '16px 18px', transition: 'border-color .6s, box-shadow .6s, background .6s' }}>
              <div style={{ fontSize: '.78rem', fontWeight: 800, color: 'var(--gg-tsoft)', marginBottom: '10px', letterSpacing: '.06em' }}>{L.legendTitle}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {legendItems.map(item => {
                  const [, , ul] = shiftColors(seasonKey, item.id);
                  return (
                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                      <span style={{ width: '11px', height: '11px', borderRadius: '4px', background: ul, flex: '0 0 auto', transition: 'background .5s', boxShadow: item.id === 'paid_leave' ? 'inset 0 0 0 1px var(--gg-acc)' : undefined }} />
                      <span style={{ fontSize: '.82rem', fontWeight: 700, color: 'var(--gg-text)' }}>{item.label}</span>
                      <span style={{ marginLeft: 'auto', fontSize: '.72rem', fontWeight: 600, color: 'var(--gg-tsoft)' }}>{item.time}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        )}
      </div>
      )}

      {selectedDay !== null && !isDesktop && (
        <div data-screen-label="Day Detail Sheet" onClick={e => { if (e.target === e.currentTarget) setSelectedDay(null); }}
          style={{ position: 'fixed', inset: 0, zIndex: 20, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', padding: '0 12px calc(env(safe-area-inset-bottom,0px) + 16px)', background: 'rgba(60,45,72,.32)', backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)', animation: 'gg-fadeslide .22s ease' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '420px', background: '#fff', borderRadius: '26px', padding: '22px 22px 24px', boxShadow: '0 20px 60px rgba(60,40,70,.3)', animation: 'gg-cellin .34s cubic-bezier(.34,1.25,.5,1) both' }}>
            <button onClick={() => setSelectedDay(null)} aria-label="Close" style={{ position: 'absolute', top: '12px', right: '14px', width: '34px', height: '34px', border: 'none', background: 'var(--gg-soft)', borderRadius: '50%', fontSize: '1.2rem', color: 'var(--gg-tsoft)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit' }}>×</button>
            <img ref={charRef} src={theme.char} alt="" style={{ width: '78px', height: '78px', margin: '-58px auto 0', display: 'block', filter: 'drop-shadow(0 8px 16px rgba(60,40,70,.18))' }} />
            <h3 style={{ fontSize: '1.06rem', textAlign: 'center', margin: '8px 0 14px', color: 'var(--gg-text)', fontWeight: 700 }}>{L.fmtDate(month, detailDay, L.wd[detailDate.getDay()])}</h3>
            {/* Scrolls by itself, so the character above can stick out of the sheet. */}
            <div style={{ maxHeight: 'calc(100dvh - 210px)', overflowY: 'auto', overscrollBehavior: 'contain', margin: '0 -8px', padding: '2px 8px' }}>
            {detailSc && <div style={{ display: 'flex', justifyContent: 'center' }}><div ref={badgeRef} style={{ fontSize: '1rem', fontWeight: 800, padding: '6px 20px', borderRadius: '999px', background: detailSc[0], color: detailSc[1], transition: 'background .5s, color .5s', boxShadow: detailSchedule && isPaidLeave(detailSchedule.shiftId) ? 'inset 0 0 0 1px var(--gg-acc)' : undefined }}>{detailShiftLabel}</div></div>}
            {detailTimeStr && <p style={{ textAlign: 'center', fontSize: '.92rem', fontWeight: 600, color: 'var(--gg-text)', margin: '12px 0 0', minHeight: '1em' }}>{detailTimeStr}</p>}
            {shiftEdit}
            {dayTrackers}
            <GRow gomi={detailGomi} gc={detailGomiColors} L={L} />
            <WRow wxText={wxText} wxDotColor={wxDotColor} wxTemp={wxTemp} wxPop={wxPop} wxPlace={L.wxPlace} />
            <p style={{ textAlign: 'center', fontSize: '.84rem', color: 'var(--gg-tsoft)', marginTop: '14px', lineHeight: 1.6 }}>{L.msg[seasonKey]}</p>
            </div>
          </div>
        </div>
      )}

      {wxOpen && (
        <div onClick={e => { if (e.target === e.currentTarget) setWxOpen(false); }}
          style={{ position: 'fixed', inset: 0, zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 14px', background: 'rgba(60,45,72,.32)', backdropFilter: 'blur(2px)', WebkitBackdropFilter: 'blur(2px)', animation: 'gg-fadeslide .22s ease' }}>
          <div style={{ position: 'relative', width: '100%', maxWidth: '400px', maxHeight: '86dvh', overflowY: 'auto', background: '#fff', borderRadius: '26px', padding: '22px 22px 20px', boxShadow: '0 20px 60px rgba(60,40,70,.3)', animation: 'gg-cellin .34s cubic-bezier(.34,1.25,.5,1) both' }}>
            <button onClick={() => setWxOpen(false)} aria-label="close" style={{ position: 'absolute', top: '12px', right: '14px', width: '34px', height: '34px', border: 'none', background: 'var(--gg-soft)', borderRadius: '50%', fontSize: '1.2rem', color: 'var(--gg-tsoft)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'inherit' }}>×</button>
            <div style={{ fontSize: '.72rem', fontWeight: 800, color: 'var(--gg-tsoft)', letterSpacing: '.06em', textAlign: 'center' }}>{L.wxTitle}</div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginTop: '12px' }}>
              {wxPopDotColor && <span style={{ width: '14px', height: '14px', borderRadius: '50%', background: wxPopDotColor, flex: '0 0 auto' }} />}
              <span style={{ fontSize: '2.3rem', fontWeight: 900, color: 'var(--gg-text)', lineHeight: 1 }}>{wxPopTemp}</span>
              <span style={{ fontSize: '.95rem', fontWeight: 700, color: 'var(--gg-text)' }}>{wxPopCond}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginTop: '18px' }}>
              {wxRows.map((r, i) => (
                <div key={i} style={{ background: 'var(--gg-soft)', borderRadius: '12px', padding: '9px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', transition: 'background .6s' }}>
                  <span style={{ fontSize: '.7rem', fontWeight: 800, color: 'var(--gg-tsoft)' }}>{r.k}</span>
                  <span style={{ fontSize: '.8rem', fontWeight: 800, color: 'var(--gg-text)', textAlign: 'right' }}>{r.v}</span>
                </div>
              ))}
            </div>
            <div style={{ fontSize: '.72rem', fontWeight: 800, color: 'var(--gg-tsoft)', letterSpacing: '.06em', marginTop: '16px' }}>{L.hourly}</div>
            <div style={{ display: 'flex', gap: '6px', marginTop: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
              {wxHours.map((h, i) => (
                <div key={i} style={{ flex: '0 0 auto', minWidth: '52px', background: 'var(--gg-soft)', borderRadius: '12px', padding: '8px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', transition: 'background .6s' }}>
                  <span style={{ fontSize: '.64rem', fontWeight: 700, color: 'var(--gg-tsoft)' }}>{L.fmtHour(h.hh)}</span>
                  <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: h.col }} />
                  <span style={{ fontSize: '.78rem', fontWeight: 800, color: 'var(--gg-text)' }}>{h.temp}</span>
                  <span style={{ fontSize: '.62rem', fontWeight: 700, color: '#5B96D8' }}>{h.pop}</span>
                </div>
              ))}
            </div>
            <p style={{ textAlign: 'center', fontSize: '.66rem', color: 'var(--gg-tsoft)', margin: '14px 0 0', opacity: 0.8 }}>Open-Meteo · Ikeda 34.82N 135.43E</p>
          </div>
        </div>
      )}
    </div>
  );
}

function DCard({ theme, seasonKey, L, year, month, day, schedule, sc, shiftLabel, timeStr, gomi, gc, wxText, wxDotColor, wxTemp, wxPop, charRef, badgeRef, shiftEdit, dayTrackers }: {
  theme: typeof THEMES[SeasonKey]; seasonKey: SeasonKey; L: typeof LANG[LangKey]; year: number; month: number; day: number; schedule: ScheduleDTO | undefined;
  sc: [string, string, string] | null; shiftLabel: string; timeStr: string; gomi: { kind: GomiKind } | null; gc: [string, string, string] | null;
  wxText: string; wxDotColor: string | null; wxTemp: string; wxPop: string;
  charRef: React.Ref<HTMLImageElement>; badgeRef: React.Ref<HTMLDivElement>;
  shiftEdit: React.ReactNode; dayTrackers: React.ReactNode;
}) {
  const date = new Date(year, month, day);
  return (
    <div style={{ background: 'var(--gg-card)', backdropFilter: 'blur(9px) saturate(1.06)', WebkitBackdropFilter: 'blur(9px) saturate(1.06)', borderRadius: '20px', border: '1px solid var(--gg-bord)', boxShadow: 'var(--gg-sh)', padding: '52px 20px 20px', position: 'relative', marginTop: '38px', transition: 'border-color .6s, box-shadow .6s, background .6s' }}>
      <img ref={charRef} src={theme.char} alt="" style={{ width: '82px', height: '82px', position: 'absolute', top: '-42px', left: '50%', marginLeft: '-41px', filter: 'drop-shadow(0 8px 16px rgba(60,40,70,.18))' }} />
      <h3 style={{ fontSize: '1.04rem', textAlign: 'center', margin: '0 0 12px', color: 'var(--gg-text)', fontWeight: 700 }}>{L.fmtDate(month, day, L.wd[date.getDay()])}</h3>
      {sc && <div style={{ display: 'flex', justifyContent: 'center' }}><div ref={badgeRef} style={{ fontSize: '1rem', fontWeight: 800, padding: '6px 20px', borderRadius: '999px', background: sc[0], color: sc[1], transition: 'background .5s, color .5s', boxShadow: schedule && isPaidLeave(schedule.shiftId) ? 'inset 0 0 0 1px var(--gg-acc)' : undefined }}>{shiftLabel}</div></div>}
      {timeStr && <p style={{ textAlign: 'center', fontSize: '.9rem', fontWeight: 600, color: 'var(--gg-text)', margin: '11px 0 0' }}>{timeStr}</p>}
      {shiftEdit}
      {dayTrackers}
      <GRow gomi={gomi} gc={gc} L={L} />
      <WRow wxText={wxText} wxDotColor={wxDotColor} wxTemp={wxTemp} wxPop={wxPop} wxPlace={L.wxPlace} />
      <p style={{ textAlign: 'center', fontSize: '.82rem', color: 'var(--gg-tsoft)', margin: '13px 0 0', lineHeight: 1.6 }}>{L.msg[seasonKey]}</p>
    </div>
  );
}

function GRow({ gomi, gc, L }: { gomi: { kind: GomiKind } | null; gc: [string, string, string] | null; L: typeof LANG[LangKey] }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginTop: '14px', padding: '10px 14px', borderRadius: '14px', background: 'var(--gg-soft)', flexWrap: 'wrap', transition: 'background .6s' }}>
      {gomi && gc ? (
        <>
          <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: gc[2], flex: '0 0 auto', transition: 'background .5s' }} />
          <span style={{ fontSize: '.9rem', fontWeight: 700, color: 'var(--gg-text)' }}>{L.gomi[gomi.kind]?.[1] ?? gomi.kind}</span>
          <span style={{ fontSize: '.72rem', color: 'var(--gg-tsoft)' }}>{L.gomiNote}</span>
        </>
      ) : <span style={{ fontSize: '.86rem', fontWeight: 700, color: 'var(--gg-tsoft)' }}>{L.noGomi}</span>}
    </div>
  );
}

function WRow({ wxText, wxDotColor, wxTemp, wxPop, wxPlace }: { wxText: string; wxDotColor: string | null; wxTemp: string; wxPop: string; wxPlace: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', marginTop: '10px', padding: '10px 14px', borderRadius: '14px', background: 'var(--gg-soft)', transition: 'background .6s' }}>
      <div style={{ fontSize: '.66rem', fontWeight: 800, color: 'var(--gg-tsoft)', letterSpacing: '.06em' }}>{wxPlace}</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
        {wxDotColor && <span style={{ width: '11px', height: '11px', borderRadius: '50%', background: wxDotColor, flex: '0 0 auto' }} />}
        <span style={{ fontSize: wxDotColor ? '.88rem' : '.86rem', fontWeight: 700, color: wxDotColor ? 'var(--gg-text)' : 'var(--gg-tsoft)' }}>{wxText}</span>
        {wxTemp && <span style={{ fontSize: '.85rem', fontWeight: 800, color: 'var(--gg-text)' }}>{wxTemp}</span>}
        {wxPop && <span style={{ fontSize: '.72rem', fontWeight: 700, color: 'var(--gg-tsoft)' }}>{wxPop}</span>}
      </div>
    </div>
  );
}
