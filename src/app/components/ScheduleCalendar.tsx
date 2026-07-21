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
import { ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import type { ScheduleDTO } from '@/lib/schedule-service';
import { SHIFT_META, formatTimeRange, type ShiftId } from '@/lib/shifts';
import { THEMES, themeForMonth, type ThemeId } from '@/lib/themes';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

type ApiResponse = {
  ok: boolean;
  schedules?: ScheduleDTO[];
  error?: string;
};

export default function ScheduleCalendar() {
  const today = useMemo(() => new Date(), []);
  const [cursor, setCursor] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [items, setItems] = useState<ScheduleDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<ScheduleDTO | null>(null);
  const [themeMode, setThemeMode] = useState<'auto' | 'manual'>('auto');
  const [manualTheme, setManualTheme] = useState<ThemeId>('summer-night');
  const [particlesOn, setParticlesOn] = useState(true);

  const year = cursor.getFullYear();
  const month = cursor.getMonth() + 1;

  const effectiveThemeId: ThemeId =
    themeMode === 'auto' ? themeForMonth(month) : manualTheme;
  const theme = THEMES[effectiveThemeId];

  useEffect(() => {
    try {
      const mode = localStorage.getItem('ganga-theme-mode');
      const manual = localStorage.getItem('ganga-manual-theme') as ThemeId | null;
      const particles = localStorage.getItem('ganga-particles');
      if (mode === 'manual' || mode === 'auto') setThemeMode(mode);
      if (manual && THEMES[manual]) setManualTheme(manual);
      if (particles === '0') setParticlesOn(false);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('ganga-theme-mode', themeMode);
      localStorage.setItem('ganga-manual-theme', manualTheme);
      localStorage.setItem('ganga-particles', particlesOn ? '1' : '0');
    } catch {
      // ignore
    }
  }, [themeMode, manualTheme, particlesOn]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/schedules?year=${year}&month=${month}`, { cache: 'no-store' });
      const data = (await res.json()) as ApiResponse;
      if (!res.ok || !data.ok) throw new Error(data.error || `HTTP ${res.status}`);
      setItems(data.schedules || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Gagal load schedule');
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

  const themeStyle = {
    '--g-primary': theme.primary,
    '--g-secondary': theme.secondary,
    '--g-accent': theme.accent,
    '--g-card': theme.card,
    '--g-text': theme.text,
    '--g-muted': theme.muted,
    '--g-glow': theme.glow,
    background: theme.bg,
    color: theme.text,
  } as React.CSSProperties;

  return (
    <div className="min-h-screen transition-colors duration-500" style={themeStyle}>
      {particlesOn && <ParticleField kind={theme.particle} />}

      <div className="relative mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-[var(--g-muted)] backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-[var(--g-primary)]" />
              {theme.label}
            </div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Ganga Schedule</h1>
            <p className="mt-1 text-sm text-[var(--g-muted)]">Jadwal bulanan · powered by Neon DB</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={themeMode}
              onChange={(e) => setThemeMode(e.target.value as 'auto' | 'manual')}
              className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm outline-none"
            >
              <option value="auto">Auto bulan</option>
              <option value="manual">Manual</option>
            </select>
            <select
              value={manualTheme}
              disabled={themeMode === 'auto'}
              onChange={(e) => setManualTheme(e.target.value as ThemeId)}
              className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm outline-none disabled:opacity-50"
            >
              {Object.values(THEMES).map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setParticlesOn((v) => !v)}
              className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm"
            >
              {particlesOn ? '✨ On' : '✨ Off'}
            </button>
          </div>
        </header>

        <div
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/10 p-3 backdrop-blur sm:p-4"
          style={{ background: 'var(--g-card)', boxShadow: `0 0 40px var(--g-glow)` }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCursor((d) => subMonths(d, 1))}
              className="rounded-xl border border-white/10 bg-white/5 p-2 hover:bg-white/10"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setCursor((d) => addMonths(d, 1))}
              className="rounded-xl border border-white/10 bg-white/5 p-2 hover:bg-white/10"
              aria-label="Next month"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="ml-1 text-lg font-semibold sm:text-xl">
              {format(cursor, 'MMMM yyyy')}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCursor(new Date(today.getFullYear(), today.getMonth(), 1))}
            className="rounded-xl px-4 py-2 text-sm font-semibold text-black"
            style={{ background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})` }}
          >
            Hari Ini
          </button>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {(Object.keys(SHIFT_META) as ShiftId[]).map((id) => (
            <span
              key={id}
              className="inline-flex items-center gap-2 rounded-full border border-white/10 px-2.5 py-1 text-xs"
              style={{ background: SHIFT_META[id].soft }}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: SHIFT_META[id].color }} />
              {SHIFT_META[id].labelJp}
            </span>
          ))}
        </div>

        <div
          className="overflow-hidden rounded-3xl border border-white/10 backdrop-blur"
          style={{ background: 'var(--g-card)' }}
        >
          <div className="grid grid-cols-7 border-b border-white/10 text-center text-xs font-medium text-[var(--g-muted)] sm:text-sm">
            {WEEKDAYS.map((d) => (
              <div key={d} className="px-1 py-3">
                {d}
              </div>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-7">
              {Array.from({ length: 35 }).map((_, i) => (
                <div key={i} className="min-h-[84px] animate-pulse border border-white/5 bg-white/5 p-2 sm:min-h-[100px]" />
              ))}
            </div>
          ) : error ? (
            <div className="p-8 text-center text-sm text-rose-200">
              {error}
              <div className="mt-3">
                <button
                  type="button"
                  onClick={load}
                  className="rounded-xl bg-white/10 px-4 py-2 text-white"
                >
                  Coba lagi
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
                const shiftId = (schedule?.shiftId || '') as ShiftId;
                const meta = SHIFT_META[shiftId];

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => schedule && setSelected(schedule)}
                    className={cn(
                      'min-h-[84px] border border-white/5 p-1.5 text-left transition sm:min-h-[104px] sm:p-2',
                      inMonth ? 'opacity-100' : 'opacity-35',
                      schedule ? 'hover:bg-white/5 cursor-pointer' : 'cursor-default',
                      isToday && 'ring-1 ring-inset',
                    )}
                    style={
                      isToday
                        ? { boxShadow: `inset 0 0 0 1px ${theme.primary}` }
                        : undefined
                    }
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <span
                        className={cn(
                          'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                          isToday && 'text-black',
                        )}
                        style={isToday ? { background: theme.primary } : undefined}
                      >
                        {format(day, 'd')}
                      </span>
                    </div>
                    {schedule && meta ? (
                      <div
                        className="rounded-xl px-1.5 py-1 text-[10px] leading-tight sm:text-xs"
                        style={{ background: meta.soft, color: theme.text }}
                      >
                        <div className="font-semibold" style={{ color: meta.color }}>
                          {meta.labelJp}
                        </div>
                        <div className="mt-0.5 hidden text-[10px] opacity-80 sm:block">
                          {formatTimeRange(schedule.timeStart, schedule.timeEnd)}
                        </div>
                      </div>
                    ) : null}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <footer className="mt-8 text-center text-xs text-[var(--g-muted)]">
          Ganga Schedule Universal · Neon · no Google Sheets
        </footer>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 sm:items-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 20, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              className="w-full max-w-md rounded-3xl border border-white/10 p-5 shadow-2xl"
              style={{ background: theme.card, color: theme.text }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs uppercase tracking-wider text-[var(--g-muted)]">
                    {selected.weekdayJp || format(new Date(selected.date), 'EEE')}
                  </div>
                  <h2 className="text-xl font-semibold">{selected.date}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-white/10 p-2 hover:bg-white/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {(() => {
                const meta = SHIFT_META[selected.shiftId as ShiftId];
                return (
                  <div className="space-y-3 text-sm">
                    <div
                      className="rounded-2xl px-4 py-3"
                      style={{ background: meta?.soft || 'rgba(255,255,255,0.06)' }}
                    >
                      <div className="text-xs text-[var(--g-muted)]">Shift</div>
                      <div className="text-lg font-semibold" style={{ color: meta?.color }}>
                        {selected.shiftJp}
                      </div>
                      <div className="text-[var(--g-muted)]">{meta?.labelId}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl bg-white/5 px-4 py-3">
                        <div className="text-xs text-[var(--g-muted)]">Waktu</div>
                        <div className="font-medium">
                          {formatTimeRange(selected.timeStart, selected.timeEnd)}
                        </div>
                      </div>
                      <div className="rounded-2xl bg-white/5 px-4 py-3">
                        <div className="text-xs text-[var(--g-muted)]">Departemen</div>
                        <div className="font-medium">{selected.department || '—'}</div>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-white/5 px-4 py-3">
                      <div className="text-xs text-[var(--g-muted)]">Catatan</div>
                      <div className="font-medium">{selected.note || '—'}</div>
                    </div>
                  </div>
                );
              })()}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ParticleField({ kind }: { kind: string }) {
  const dots = useMemo(() => Array.from({ length: 18 }, (_, i) => i), []);
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-50 motion-reduce:hidden">
      {dots.map((i) => (
        <span
          key={i}
          className="absolute h-1 w-1 rounded-full bg-white/70 animate-pulse"
          style={{
            left: `${(i * 17) % 100}%`,
            top: `${(i * 29) % 100}%`,
            animationDelay: `${i * 0.2}s`,
            boxShadow:
              kind === 'star' || kind === 'firefly'
                ? '0 0 8px rgba(255,255,255,0.8)'
                : '0 0 4px rgba(255,255,255,0.4)',
          }}
        />
      ))}
    </div>
  );
}
