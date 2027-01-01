'use client';

import { useEffect, useRef, useState } from 'react';
import type { LangKey } from '@/lib/i18n';
import { TT } from '@/lib/tracker-text';
import { MAX_LABEL, MAX_OPTIONS, MAX_TITLE, TRACKER_ICONS, optionLabel, trackerTitle, type Tracker, type TrackerKind, type TrackerIcon as IconName } from '@/lib/trackers';
import TrackerIcon from './TrackerIcon';
import { checkPin } from './YearTracker';

const PALETTE = [
  '#F2785C', '#F4AFA9', '#F7CF4A', '#DDB05E', '#C8693A', '#70442A',
  '#7CC576', '#A3B18A', '#2F7D5B', '#A8E0CC', '#4C9BE0', '#3F5FA8',
  '#B79BE0', '#E58FB8', '#85858E', '#34343C',
];

type Row = { id: string; text: string; color: string };
type Props = {
  tracker: Tracker | null;
  lang: LangKey;
  onClose: () => void;
  onSaved: (t: Tracker) => void;
  onDeleted: (id: string) => void;
};

const newId = () => `o_${Math.random().toString(36).slice(2, 10)}`;

export default function TrackerEditor({ tracker, lang, onClose, onSaved, onDeleted }: Props) {
  const T = TT[lang];
  const startTitle = tracker ? trackerTitle(tracker, lang) : '';
  const [title, setTitle] = useState(startTitle);
  const [kind, setKind] = useState<TrackerKind>(tracker?.kind ?? 'color');
  const [icon, setIcon] = useState<IconName>(tracker?.icon ?? 'heart');
  const [rows, setRows] = useState<Row[]>(() => tracker
    ? tracker.options.map((o) => ({ id: o.id, text: optionLabel(tracker.id, o, lang), color: o.color }))
    : [{ id: newId(), text: '', color: PALETTE[8] }, { id: newId(), text: '', color: PALETTE[1] }]);
  const [openColor, setOpenColor] = useState<string | null>(null);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (d && !d.open) d.showModal();
    const before = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = before; };
  }, []);

  const patch = (id: string, p: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const addRow = () => {
    const used = new Set(rows.map((r) => r.color.toUpperCase()));
    setRows((rs) => [...rs, { id: newId(), text: '', color: PALETTE.find((c) => !used.has(c)) ?? PALETTE[0] }]);
  };

  const moveUp = (i: number) => setRows((rs) => {
    const next = [...rs];
    [next[i - 1], next[i]] = [next[i], next[i - 1]];
    return next;
  });

  const send = async (method: 'POST' | 'PUT' | 'DELETE', body?: unknown) => {
    setBusy(true);
    setErr(null);
    try {
      const res = checkPin(await fetch(tracker ? `/api/trackers/${tracker.id}` : '/api/trackers', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      }));
      if (!res.ok) throw new Error(String(res.status));
      return await res.json();
    } catch {
      setErr(T.saveErr);
      setBusy(false);
      return null;
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    // A ticked sheet has one option, which goes by the sheet's own name.
    const sent = kind === 'check' ? rows.slice(0, 1) : rows;
    if (!title.trim() || (kind === 'color' && rows.some((r) => !r.text.trim()))) { setErr(T.fill); return; }
    // Wording left as it was keeps following the language switch.
    const keep = <V,>(text: string, shown: string, stored: V) => (text.trim() === shown ? stored : text.trim());
    const res = await send(tracker ? 'PUT' : 'POST', {
      title: tracker ? keep(title, startTitle, tracker.title) : title.trim(),
      kind,
      icon,
      options: sent.map((r) => {
        const old = tracker?.options.find((o) => o.id === r.id);
        const text = r.text.trim() || title.trim().slice(0, MAX_LABEL);
        return { id: r.id, color: r.color, label: old && tracker ? keep(text, optionLabel(tracker.id, old, lang), old.label) : text };
      }),
    });
    if (res) onSaved(res.tracker);
  };

  const remove = async () => {
    if (!tracker) return;
    if (!sure) { setSure(true); return; }
    if (await send('DELETE')) onDeleted(tracker.id);
  };

  return (
    <dialog ref={dialogRef} className="gg-edit" aria-labelledby="gg-edit-h" onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <form onSubmit={save} noValidate>
        <h2 id="gg-edit-h">{tracker ? T.editTitle : T.newTitle}</h2>

        <label className="gg-edit-label" htmlFor="gg-edit-name">{T.name}</label>
        <input id="gg-edit-name" className="gg-line" value={title} maxLength={MAX_TITLE} placeholder={T.namePh} onChange={(e) => setTitle(e.target.value)} />

        <div className="gg-edit-label">{T.icon}</div>
        <div className="gg-edit-icons">
          {TRACKER_ICONS.map((n) => (
            <button key={n} type="button" aria-label={n} aria-pressed={icon === n} onClick={() => setIcon(n)}><TrackerIcon name={n} size={30} /></button>
          ))}
        </div>

        <div className="gg-edit-label">{T.kind}</div>
        <div className="gg-edit-kind">
          {(['color', 'check'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setOpenColor(null); }}>{k === 'color' ? T.kindColor : T.kindCheck}</button>
          ))}
        </div>

        <div className="gg-edit-label">{kind === 'check' ? T.checkColor : T.options}</div>
        <ul className="gg-edit-rows">
          {(kind === 'check' ? rows.slice(0, 1) : rows).map((r, i) => (
            <li key={r.id}>
              <div>
                <button type="button" className="gg-edit-swatch" style={{ background: r.color }} aria-label={`${T.color} ${r.text}`} aria-expanded={openColor === r.id} onClick={() => setOpenColor(openColor === r.id ? null : r.id)} />
                {kind === 'color' && <><input className="gg-line" value={r.text} maxLength={MAX_LABEL} placeholder={T.optionPh} aria-label={`${T.options} ${i + 1}`} onChange={(e) => patch(r.id, { text: e.target.value })} />
                <button type="button" className="gg-edit-mini" disabled={i === 0} aria-label={`${T.up} ${r.text}`} onClick={() => moveUp(i)}>
                  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 16V4M5 9l5-5 5 5" /></svg>
                </button>
                <button type="button" className="gg-edit-mini" disabled={rows.length === 1} aria-label={`${T.remove} ${r.text}`} onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))}>
                  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
                </button></>}
              </div>
              {openColor === r.id && (
                <div className="gg-edit-colors">
                  {PALETTE.map((c) => (
                    <button key={c} type="button" style={{ background: c }} aria-label={c} aria-pressed={r.color.toUpperCase() === c} onClick={() => { patch(r.id, { color: c }); setOpenColor(null); }} />
                  ))}
                  <label>{T.otherColor}<input type="color" value={r.color} onChange={(e) => patch(r.id, { color: e.target.value })} /></label>
                </div>
              )}
            </li>
          ))}
        </ul>
        {kind === 'color' && rows.length < MAX_OPTIONS && <button type="button" className="gg-link" onClick={addRow}>{T.addOption}</button>}

        {err && <p role="alert" className="gg-edit-err">{err}</p>}
        <div className="gg-edit-foot">
          <button type="submit" className="gg-edit-save" disabled={busy}>{T.save}</button>
          <button type="button" className="gg-link" onClick={onClose}>{T.cancel}</button>
          {tracker && <button type="button" className="gg-link gg-edit-del" disabled={busy} onClick={remove}>{sure ? T.delSure : T.del}</button>}
        </div>
      </form>
    </dialog>
  );
}
