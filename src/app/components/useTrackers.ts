'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { Marks, Tracker } from '@/lib/trackers';

/** A PIN that stopped working (changed or expired) sends the visitor back to the PIN page. */
export function checkPin(res: Response) {
  if (res.status === 401 || res.status === 403) window.location.reload();
  return res;
}

/** The sheets and one year of marks. Pass null while the page does not show them. */
export function useTrackers(year: number | null) {
  const [trackers, setTrackers] = useState<Tracker[] | null>(null);
  const [marks, setMarks] = useState<Marks>({});
  const [status, setStatus] = useState<'loading' | 'ok' | 'err'>('loading');
  const [saveErr, setSaveErr] = useState(false);
  const [tries, setTries] = useState(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());

  useEffect(() => {
    if (year === null) return;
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
  }, [year, tries]);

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

  const reload = useCallback(() => setTries((n) => n + 1), []);
  return { trackers, setTrackers, marks, status, saveErr, setSaveErr, mark, reload };
}

export type TrackerData = ReturnType<typeof useTrackers>;
