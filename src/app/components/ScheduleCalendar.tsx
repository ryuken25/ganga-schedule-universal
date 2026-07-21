'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react';
import SeasonalParticles from '@/components/SeasonalParticles';
import { getGarbage } from '@/lib/garbage';
import type { ScheduleDTO } from '@/lib/schedule-service';
import { SEASONS, seasonForMonth, type SeasonId } from '@/lib/seasons';
import { SHIFT_META, formatTimeRange, type ShiftId } from '@/lib/shifts';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
const SEASON_ORDER: Array<SeasonId | 'auto'> = ['auto', 'spring', 'tsuyu', 'summer', 'autumn', 'winter'];

type ApiResponse = {
  ok: boolean;
  schedules?: ScheduleDTO[];
  error?: string;
};

type Mode = 'work' | 'garbage';

export default function ScheduleCalendar() {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [items, setItems] = useState<ScheduleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<ScheduleDTO | null>(null);
  const [selectedGarbage, setSelectedGarbage] = useState<{
    date: string;
    weekday: string;
    text: string;
    icon: string;
    note: string;
    color: string;
    soft: string;
  } | null>(null);
  const [mode, setMode] = useState<Mode>('work');
  const [seasonLock, setSeasonLock] = useState<SeasonId | 'auto'>('auto');

  const year = cursor.getFullYear();
  const month = cursor.getMonth() + 1;
  const seasonId = seasonLock === 'auto' ? seasonForMonth(month) : seasonLock;
  const theme = SEASONS[seasonId];

  useEffect(() => {
    try {
      const saved = localStorage.getItem('ganga-season') as SeasonId | 'auto' | null;
      if (saved && (saved === 'auto' || SEASONS[saved as SeasonId])) setSeasonLock(saved);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('ganga-season', seasonLock);
    } catch {
      // ignore
    }
  }, [seasonLock]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/schedules?year=${year}&month=${month}`, { cache: 'no-store' });
      const data = (await res.json()) as ApiResponse;
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setItems(data.schedules || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : '読み込みに失敗しました');
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [year, month]);

  useEffect(() => {
    load();
  }, [load]);

  const byDate = useMemo(() => {
    const map = new Map<string, ScheduleDTO>();
    for (const s of items) map.set(s.date, s);
    return map;
  }, [items]);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(cursor), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(cursor), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [cursor]);

  function goMonth(next: Date) {
    setCursor(next);
    setSelected(null);
    setSelectedGarbage(null);
  }

  return (
    <div
      className="relative min-h-screen overflow-x-hidden transition-[background,color] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]"
      style={{
        background: theme.bg,
        color: theme.text,
        fontFamily: '"Zen Maru Gothic", "Noto Sans JP", system-ui, sans-serif',
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <SeasonalParticles key={seasonId} season={seasonId} />

      <div className="relative z-[1] mx-auto min-h-screen max-w-[520px] px-3.5 pb-10 pt-4 sm:px-4">
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h1 className="text-[1.35rem] font-bold leading-tight tracking-wide" style={{ color: theme.text }}>
              ガンガのスケジュール
            </h1>
            <AnimatePresence mode="wait" initial={false}>
              <motion.p
                key={`${year}-${month}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28 }}
                className="mt-1 text-sm"
                style={{ color: theme.textSoft }}
              >
                {year}年 {month}月 · {theme.emoji} {theme.label}
              </motion.p>
            </AnimatePresence>
          </div>

          <div
            className="flex flex-wrap justify-end gap-1 rounded-2xl border p-1 shadow-sm"
            style={{ background: theme.card, borderColor: theme.border, boxShadow: theme.shadow }}
          >
            {SEASON_ORDER.map((s) => {
              const active = seasonLock === s;
              const label =
                s === 'auto' ? '自動' : s === 'spring' ? '🌸' : s === 'tsuyu' ? '☔' : s === 'summer' ? '☀️' : s === 'autumn' ? '🍁' : '❄️';
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSeasonLock(s)}
                  className="rounded-xl px-2 py-1 text-xs font-medium transition"
                  style={{
                    background: active ? theme.accentSoft : 'transparent',
                    color: active ? theme.text : theme.textSoft,
                  }}
                  title={s}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </header>

        <nav className="mb-4 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => goMonth(subMonths(cursor, 1))}
            className="rounded-2xl border px-3 py-2 shadow-sm transition active:scale-95"
            style={{ background: theme.card, borderColor: theme.border, boxShadow: theme.shadow, color: theme.text }}
            aria-label="前の月"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setMode((m) => (m === 'work' ? 'garbage' : 'work'))}
            className="inline-flex items-center gap-1.5 rounded-2xl border px-3 py-2 text-sm font-semibold shadow-sm transition active:scale-95"
            style={{
              background: mode === 'garbage' ? theme.accentSoft : theme.card,
              borderColor: theme.border,
              boxShadow: theme.shadow,
              color: theme.text,
            }}
          >
            <Trash2 className="h-4 w-4" />
            ゴミ予定
          </button>
          <button
            type="button"
            onClick={() => goMonth(new Date(today.getFullYear(), today.getMonth(), 1))}
            className="rounded-2xl px-4 py-2 text-sm font-semibold text-white shadow-sm transition active:scale-95"
            style={{ background: theme.accent, boxShadow: theme.shadow }}
          >
            今日
          </button>
          <button
            type="button"
            onClick={() => goMonth(addMonths(cursor, 1))}
            className="rounded-2xl border px-3 py-2 shadow-sm transition active:scale-95"
            style={{ background: theme.card, borderColor: theme.border, boxShadow: theme.shadow, color: theme.text }}
            aria-label="次の月"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </nav>

        {mode === 'work' && (
          <div className="mb-3 flex flex-wrap justify-center gap-1.5">
            {(Object.keys(SHIFT_META) as ShiftId[]).map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px]"
                style={{ background: SHIFT_META[id].soft, color: theme.text }}
              >
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: SHIFT_META[id].color }} />
                {SHIFT_META[id].labelJp}
              </span>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${year}-${month}-${mode}-${seasonId}`}
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-[18px] border shadow-sm"
            style={{ background: theme.card, borderColor: theme.border, boxShadow: theme.shadow }}
          >
            <div
              className="grid grid-cols-7 border-b text-center text-xs font-medium sm:text-sm"
              style={{ borderColor: theme.border, color: theme.textSoft, background: theme.bgSoft }}
            >
              {WEEKDAYS.map((d) => (
                <div key={d} className="px-1 py-2.5">
                  {d}
                </div>
              ))}
            </div>

            {loading && mode === 'work' ? (
              <div className="grid grid-cols-7">
                {Array.from({ length: 35 }).map((_, i) => (
                  <div
                    key={i}
                    className="min-h-[74px] animate-pulse border p-1.5 sm:min-h-[88px]"
                    style={{ borderColor: `${theme.border}`, background: theme.bgSoft }}
                  />
                ))}
              </div>
            ) : error && mode === 'work' ? (
              <div className="p-8 text-center text-sm" style={{ color: '#e11d48' }}>
                {error}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={load}
                    className="rounded-xl px-4 py-2"
                    style={{ background: theme.bgSoft, color: theme.text }}
                  >
                    もう一度
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-7">
                {days.map((day) => {
                  const key = format(day, 'yyyy-MM-dd');
                  const schedule = byDate.get(key);
                  const inMonth = isSameMonth(day, cursor);
                  const isToday = isSameDay(day, today);
                  const garbage = getGarbage(day.getFullYear(), day.getMonth() + 1, day.getDate());
                  const shiftId = (schedule?.shiftId || '') as ShiftId;
                  const meta = SHIFT_META[shiftId];
                  const clickable = mode === 'garbage' ? !!garbage && inMonth : !!schedule;

                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={!clickable}
                      onClick={() => {
                        if (mode === 'garbage' && garbage) {
                          setSelected(null);
                          setSelectedGarbage({
                            date: key,
                            weekday: WEEKDAYS[day.getDay()],
                            ...garbage,
                          });
                          return;
                        }
                        if (schedule) {
                          setSelectedGarbage(null);
                          setSelected(schedule);
                        }
                      }}
                      className={cn(
                        'min-h-[74px] border p-1.5 text-left transition sm:min-h-[88px] sm:p-2',
                        inMonth ? 'opacity-100' : 'opacity-30',
                        clickable ? 'cursor-pointer hover:brightness-[0.99]' : 'cursor-default',
                      )}
                      style={{
                        borderColor: theme.border,
                        background: isToday ? theme.bgSoft : 'transparent',
                        boxShadow: isToday ? `inset 0 0 0 1.5px ${theme.accent}` : undefined,
                      }}
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span
                          className={cn(
                            'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                            isToday && 'text-white',
                          )}
                          style={isToday ? { background: theme.accent } : { color: theme.text }}
                        >
                          {format(day, 'd')}
                        </span>
                      </div>

                      {mode === 'garbage' ? (
                        garbage && inMonth ? (
                          <div
                            className="rounded-xl px-1.5 py-1 text-[10px] leading-tight sm:text-xs"
                            style={{ background: garbage.soft }}
                          >
                            <div className="font-semibold" style={{ color: garbage.color }}>
                              {garbage.icon} {garbage.text}
                            </div>
                          </div>
                        ) : null
                      ) : schedule && meta ? (
                        <div
                          className="rounded-xl px-1.5 py-1 text-[10px] leading-tight sm:text-xs"
                          style={{ background: meta.soft }}
                        >
                          <div className="font-semibold" style={{ color: meta.color }}>
                            {meta.labelJp}
                          </div>
                          <div className="mt-0.5 hidden text-[10px] opacity-75 sm:block" style={{ color: theme.textSoft }}>
                            {formatTimeRange(schedule.timeStart, schedule.timeEnd)}
                          </div>
                        </div>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <p className="mt-5 text-center text-[11px]" style={{ color: theme.textSoft }}>
          触ってみてね · 粒子がついてくるよ
        </p>
      </div>

      <AnimatePresence>
        {(selected || selectedGarbage) && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/25 p-4 backdrop-blur-[2px] sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setSelected(null);
              setSelectedGarbage(null);
            }}
          >
            <motion.div
              initial={{ y: 36, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 16, opacity: 0, scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="w-full max-w-md rounded-[18px] border p-5 shadow-2xl"
              style={{ background: theme.card, color: theme.text, borderColor: theme.border, boxShadow: theme.shadow }}
              onClick={(e) => e.stopPropagation()}
            >
              {selectedGarbage ? (
                <>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs" style={{ color: theme.textSoft }}>
                        {selectedGarbage.weekday}
                      </div>
                      <h2 className="text-xl font-semibold">{selectedGarbage.date}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedGarbage(null)}
                      className="rounded-xl border p-2"
                      style={{ borderColor: theme.border, background: theme.bgSoft }}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="rounded-2xl px-4 py-3" style={{ background: selectedGarbage.soft }}>
                    <div className="text-xs" style={{ color: theme.textSoft }}>
                      ゴミの日
                    </div>
                    <div className="text-lg font-semibold" style={{ color: selectedGarbage.color }}>
                      {selectedGarbage.icon} {selectedGarbage.text}
                    </div>
                    <div style={{ color: theme.textSoft }}>{selectedGarbage.note}</div>
                  </div>
                </>
              ) : selected ? (
                <>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs" style={{ color: theme.textSoft }}>
                        {selected.weekdayJp || ''}
                      </div>
                      <h2 className="text-xl font-semibold">{selected.date}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="rounded-xl border p-2"
                      style={{ borderColor: theme.border, background: theme.bgSoft }}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {(() => {
                    const meta = SHIFT_META[selected.shiftId as ShiftId];
                    return (
                      <div className="space-y-3 text-sm">
                        <div className="rounded-2xl px-4 py-3" style={{ background: meta?.soft || theme.bgSoft }}>
                          <div className="text-xs" style={{ color: theme.textSoft }}>
                            シフト
                          </div>
                          <div className="text-lg font-semibold" style={{ color: meta?.color }}>
                            {selected.shiftJp}
                          </div>
                          <div style={{ color: theme.textSoft }}>{meta?.labelId}</div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-2xl px-4 py-3" style={{ background: theme.bgSoft }}>
                            <div className="text-xs" style={{ color: theme.textSoft }}>
                              時間
                            </div>
                            <div className="font-medium">
                              {formatTimeRange(selected.timeStart, selected.timeEnd)}
                            </div>
                          </div>
                          <div className="rounded-2xl px-4 py-3" style={{ background: theme.bgSoft }}>
                            <div className="text-xs" style={{ color: theme.textSoft }}>
                              部署
                            </div>
                            <div className="font-medium">{selected.department || '—'}</div>
                          </div>
                        </div>
                        <div className="rounded-2xl px-4 py-3" style={{ background: theme.bgSoft }}>
                          <div className="text-xs" style={{ color: theme.textSoft }}>
                            メモ
                          </div>
                          <div className="font-medium">{selected.note || '—'}</div>
                        </div>
                      </div>
                    );
                  })()}
                </>
              ) : null}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
