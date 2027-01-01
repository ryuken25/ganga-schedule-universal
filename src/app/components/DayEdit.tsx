'use client';

import { useState } from 'react';
import { LANG, type LangKey } from '@/lib/i18n';
import type { Role } from '@/lib/pin-auth';
import type { ScheduleDTO } from '@/lib/schedule-service';
import { shiftColors } from '@/lib/season/shift-palette';
import type { SeasonKey } from '@/lib/season/themes';
import { SHIFT_IDS, type ShiftId } from '@/lib/shifts';
import { TT } from '@/lib/tracker-text';
import { optionLabel, trackerTitle } from '@/lib/trackers';
import { Tick, inkOn } from './controls';
import { checkPin, type TrackerData } from './useTrackers';

type ShiftProps = {
  date: string;
  current: string | undefined;
  lang: LangKey;
  seasonKey: SeasonKey;
  onSaved: (s: ScheduleDTO) => void;
};

/** Key this by date, so it closes again when another day is opened. */
export function ShiftEdit({ date, current, lang, seasonKey, onSaved }: ShiftProps) {
  const T = TT[lang];
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  const pick = async (shiftId: ShiftId) => {
    if (shiftId === current) { setOpen(false); return; }
    setBusy(true);
    setErr(false);
    try {
      const res = checkPin(await fetch('/api/schedules', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, shiftId }),
      }));
      if (!res.ok) throw new Error(String(res.status));
      onSaved((await res.json()).schedule);
      setOpen(false);
    } catch {
      setErr(true);
    }
    setBusy(false);
  };

  return (
    <div className="gg-shift-edit">
      <button type="button" className="gg-link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? T.cancel : T.editShift}</button>
      {open && (
        <ul>
          {SHIFT_IDS.map((id) => {
            const [bg, ink] = shiftColors(seasonKey, id);
            return <li key={id}><button type="button" disabled={busy} aria-pressed={id === current} onClick={() => pick(id)} style={{ background: bg, color: ink }}>{LANG[lang].shift[id][1]}</button></li>;
          })}
        </ul>
      )}
      {err && <p role="alert" className="gg-edit-err">{T.saveErr}</p>}
    </div>
  );
}

export function DayTrackers({ date, lang, role, data }: { date: string; lang: LangKey; role: Role; data: TrackerData }) {
  const T = TT[lang];
  const [openId, setOpenId] = useState<string | null>(null);
  const { trackers, marks, status, saveErr, mark, reload } = data;
  const admin = role === 'admin';
  const ready = status === 'ok';

  if (status === 'err') {
    return <p className="gg-day-note">{T.loadErr} <button type="button" className="gg-link" onClick={reload}>{T.retry}</button></p>;
  }
  if (!trackers) return <p className="gg-day-note">{T.loading}</p>;
  if (!trackers.length) return null;

  return (
    <div className="gg-day-trackers">
      <ul>
        {trackers.map((t) => {
          const value = marks[t.id]?.[date];
          const opt = t.options.find((o) => o.id === value);
          const check = t.kind === 'check';
          const open = openId === t.id;
          const row = (
            <>
              <span>{trackerTitle(t, lang)}</span>
              {!check && <em>{opt ? optionLabel(t.id, opt, lang) : admin ? T.choose : T.empty}</em>}
              {(check || opt) && <i data-empty={opt ? undefined : '1'} style={{ background: opt?.color }}>{check && opt && <Tick size={18} color={inkOn(opt.color)} />}</i>}
            </>
          );
          return (
            <li key={t.id}>
              {!admin ? <div aria-label={check ? `${trackerTitle(t, lang)}, ${opt ? T.checked : T.unchecked}` : undefined} role={check ? 'img' : undefined}>{row}</div> : check ? (
                <button type="button" role="checkbox" aria-checked={!!opt} disabled={!ready} onClick={() => mark(t.id, date, opt ? null : t.options[0].id, value)}>{row}</button>
              ) : (
                <button type="button" aria-expanded={open} disabled={!ready} onClick={() => setOpenId(open ? null : t.id)}>{row}</button>
              )}
              {admin && open && !check && (
                <ul className="gg-year-options">
                  {t.options.map((o) => (
                    <li key={o.id}>
                      <button type="button" aria-pressed={o.id === value} onClick={() => { mark(t.id, date, o.id === value ? null : o.id, value); setOpenId(null); }}>
                        <i style={{ background: o.color }} /><span>{optionLabel(t.id, o, lang)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
      {saveErr && <p role="alert" className="gg-edit-err">{T.saveErr}</p>}
    </div>
  );
}
