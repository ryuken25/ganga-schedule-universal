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
import { getGarbage } from '@/lib/garbage';
import type { ScheduleDTO } from '@/lib/schedule-service';
import { SHIFT_META, formatTimeRange, type ShiftId } from '@/lib/shifts';
import { THEMES, themeForMonth } from '@/lib/themes';
import { cn } from '@/lib/utils';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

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
  const [dir, setDir] = useState<1 | -1>(1);

  const year = cursor.getFullYear();
  const month = cursor.getMonth() + 1;
  const theme = THEMES[themeForMonth(month)];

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

  function goMonth(next: Date, direction: 1 | -1) {
    setDir(direction);
    setCursor(next);
    setSelected(null);
    setSelectedGarbage(null);
  }

  const themeStyle = {
    '--g-primary': theme.primary,
    '--g-secondary': theme.secondary,
    '--g-accent': theme.accent,
    '--g-card': theme.card,
    '--g-text': theme.text,
    '--g-muted': theme.muted,
    '--g-glow': theme.glow,
    '--g-bg': theme.bg,
    '--g-bg-to': theme.bgTo,
    color: theme.text,
    backgroundColor: theme.bg,
  } as React.CSSProperties;

  return (
    <div className="relative min-h-screen overflow-hidden" style={themeStyle}>
      {/* Cross-fade pastel backgrounds so month changes feel full-theme */}
      <AnimatePresence mode="sync" initial={false}>
        <motion.div
          key={`bg-${theme.id}`}
          className="absolute inset-0 -z-20"
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: `linear-gradient(155deg, ${theme.bg} 0%, ${theme.bgMid} 42%, ${theme.bgTo} 78%, ${theme.accent} 120%)`,
          }}
        />
      </AnimatePresence>
      <motion.div
        key={`glow-${theme.id}`}
        className="pointer-events-none absolute inset-0 -z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.85 }}
        transition={{ duration: 0.6 }}
        style={{
          background: `radial-gradient(ellipse at 18% 8%, ${theme.glow}, transparent 46%), radial-gradient(ellipse at 85% 0%, ${theme.glow}, transparent 42%), radial-gradient(ellipse at 50% 100%, ${theme.glow}, transparent 50%)`,
        }}
      />
      <ParticleField key={`p-${theme.id}`} kind={theme.particle} color={theme.primary} />

      <div className="relative mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <header className="mb-6 text-center sm:mb-8">
          <motion.h1
            key={`title-${theme.id}`}
            initial={{ opacity: 0.4, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="text-3xl font-semibold tracking-tight sm:text-4xl"
            style={{ color: theme.text }}
          >
            ガンガのスケジュール
          </motion.h1>
          <p className="mt-1 text-sm" style={{ color: theme.muted }}>
            Ganga&apos;s Schedule
          </p>
        </header>

        <motion.div
          key={`nav-${theme.id}`}
          initial={{ opacity: 0.5, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-white/60 p-3 shadow-sm backdrop-blur-md sm:p-4"
          style={{
            background: theme.card,
            boxShadow: `0 10px 40px ${theme.glow}`,
            borderColor: `${theme.primary}33`,
          }}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => goMonth(subMonths(cursor, 1), -1)}
              className="rounded-xl border p-2 transition hover:brightness-105"
              style={{
                borderColor: `${theme.primary}40`,
                background: `${theme.accent}99`,
                color: theme.text,
              }}
              aria-label="前の月"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => goMonth(addMonths(cursor, 1), 1)}
              className="rounded-xl border p-2 transition hover:brightness-105"
              style={{
                borderColor: `${theme.primary}40`,
                background: `${theme.accent}99`,
                color: theme.text,
              }}
              aria-label="次の月"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${year}-${month}`}
                initial={{ opacity: 0, x: dir * 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: dir * -18 }}
                transition={{ duration: 0.28 }}
                className="ml-1 text-lg font-semibold sm:text-xl"
              >
                {format(cursor, 'yyyy年 M月')}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'work' ? 'garbage' : 'work'))}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-sm font-semibold transition',
                mode === 'garbage'
                  ? 'border-transparent text-white'
                  : 'border-black/5 bg-white/50 text-[var(--g-text)] hover:bg-white/80',
              )}
              style={
                mode === 'garbage'
                  ? { background: `linear-gradient(90deg, ${theme.secondary}, ${theme.primary})` }
                  : undefined
              }
            >
              <Trash2 className="h-4 w-4" />
              ゴミ予定
            </button>
            <button
              type="button"
              onClick={() => goMonth(new Date(today.getFullYear(), today.getMonth(), 1), 1)}
              className="rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-sm"
              style={{ background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})` }}
            >
              今日
            </button>
          </div>
        </motion.div>

        {mode === 'work' && (
          <div className="mb-4 flex flex-wrap gap-2">
            {(Object.keys(SHIFT_META) as ShiftId[]).map((id) => (
              <span
                key={id}
                className="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs backdrop-blur"
                style={{
                  background: SHIFT_META[id].soft,
                  borderColor: `${theme.primary}22`,
                  color: theme.text,
                }}
              >
                <span className="h-2 w-2 rounded-full" style={{ background: SHIFT_META[id].color }} />
                {SHIFT_META[id].labelJp}
              </span>
            ))}
          </div>
        )}

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${year}-${month}-${mode}-${theme.id}`}
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.99 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-3xl border shadow-sm backdrop-blur-md"
            style={{
              background: theme.card,
              boxShadow: `0 12px 40px ${theme.glow}`,
              borderColor: `${theme.primary}33`,
            }}
          >
            <div className="grid grid-cols-7 border-b border-black/5 text-center text-xs font-medium text-[var(--g-muted)] sm:text-sm">
              {WEEKDAYS.map((d) => (
                <div key={d} className="px-1 py-3">
                  {d}
                </div>
              ))}
            </div>

            {loading && mode === 'work' ? (
              <div className="grid grid-cols-7">
                {Array.from({ length: 35 }).map((_, i) => (
                  <div
                    key={i}
                    className="min-h-[84px] animate-pulse border border-black/5 bg-white/40 p-2 sm:min-h-[100px]"
                  />
                ))}
              </div>
            ) : error && mode === 'work' ? (
              <div className="p-8 text-center text-sm text-rose-500">
                {error}
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={load}
                    className="rounded-xl bg-black/5 px-4 py-2 text-[var(--g-text)]"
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
                        'min-h-[84px] border border-black/5 p-1.5 text-left transition sm:min-h-[104px] sm:p-2',
                        inMonth ? 'opacity-100' : 'opacity-30',
                        clickable ? 'cursor-pointer hover:bg-white/50' : 'cursor-default',
                      )}
                      style={
                        isToday
                          ? { boxShadow: `inset 0 0 0 1.5px ${theme.primary}` }
                          : undefined
                      }
                    >
                      <div className="mb-1 flex items-center justify-between">
                        <span
                          className={cn(
                            'inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold',
                            isToday && 'text-white',
                          )}
                          style={isToday ? { background: theme.primary } : undefined}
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
                            <div className="mt-0.5 hidden text-[10px] opacity-80 sm:block">
                              {garbage.note}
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
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {(selected || selectedGarbage) && (
          <motion.div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/30 p-4 backdrop-blur-[2px] sm:items-center"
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
              className="w-full max-w-md rounded-3xl border border-white/70 p-5 shadow-2xl"
              style={{ background: theme.card, color: theme.text }}
              onClick={(e) => e.stopPropagation()}
            >
              {selectedGarbage ? (
                <>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs tracking-wider text-[var(--g-muted)]">
                        {selectedGarbage.weekday}
                      </div>
                      <h2 className="text-xl font-semibold">{selectedGarbage.date}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedGarbage(null)}
                      className="rounded-xl border border-black/5 bg-white/50 p-2"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div
                    className="rounded-2xl px-4 py-3"
                    style={{ background: selectedGarbage.soft }}
                  >
                    <div className="text-xs text-[var(--g-muted)]">ゴミの日</div>
                    <div className="text-lg font-semibold" style={{ color: selectedGarbage.color }}>
                      {selectedGarbage.icon} {selectedGarbage.text}
                    </div>
                    <div className="text-[var(--g-muted)]">{selectedGarbage.note}</div>
                  </div>
                </>
              ) : selected ? (
                <>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs tracking-wider text-[var(--g-muted)]">
                        {selected.weekdayJp || ''}
                      </div>
                      <h2 className="text-xl font-semibold">{selected.date}</h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelected(null)}
                      className="rounded-xl border border-black/5 bg-white/50 p-2"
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
                          style={{ background: meta?.soft || 'rgba(0,0,0,0.04)' }}
                        >
                          <div className="text-xs text-[var(--g-muted)]">シフト</div>
                          <div className="text-lg font-semibold" style={{ color: meta?.color }}>
                            {selected.shiftJp}
                          </div>
                          <div className="text-[var(--g-muted)]">{meta?.labelId}</div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-2xl bg-black/[0.03] px-4 py-3">
                            <div className="text-xs text-[var(--g-muted)]">時間</div>
                            <div className="font-medium">
                              {formatTimeRange(selected.timeStart, selected.timeEnd)}
                            </div>
                          </div>
                          <div className="rounded-2xl bg-black/[0.03] px-4 py-3">
                            <div className="text-xs text-[var(--g-muted)]">部署</div>
                            <div className="font-medium">{selected.department || '—'}</div>
                          </div>
                        </div>
                        <div className="rounded-2xl bg-black/[0.03] px-4 py-3">
                          <div className="text-xs text-[var(--g-muted)]">メモ</div>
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

function ParticleField({ kind, color }: { kind: string; color: string }) {
  const dots = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        i,
        left: (i * 37) % 100,
        top: (i * 53) % 100,
        size: 3 + (i % 4),
        delay: (i % 10) * 0.35,
        dur: 6 + (i % 7),
      })),
    [],
  );

  return (
    <div className="pointer-events-none fixed inset-0 -z-[5] overflow-hidden motion-reduce:hidden">
      <style jsx>{`
        @keyframes floaty {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
            opacity: 0.15;
          }
          40% {
            opacity: 0.7;
          }
          100% {
            transform: translate3d(12px, -28px, 0) scale(1.15);
            opacity: 0.05;
          }
        }
        @keyframes drift {
          0% {
            transform: translate3d(0, 0, 0);
          }
          100% {
            transform: translate3d(-18px, 22px, 0);
          }
        }
      `}</style>
      {dots.map((d) => (
        <span
          key={d.i}
          className="absolute rounded-full"
          style={{
            left: `${d.left}%`,
            top: `${d.top}%`,
            width: d.size,
            height: d.size,
            background:
              kind === 'star' || kind === 'firefly'
                ? `radial-gradient(circle, #fff 0%, ${color} 70%, transparent 100%)`
                : color,
            opacity: 0.55,
            boxShadow:
              kind === 'star' || kind === 'firefly'
                ? `0 0 10px ${color}`
                : `0 0 6px ${color}`,
            animation:
              kind === 'snow' || kind === 'rain' || kind === 'leaf'
                ? `drift ${d.dur}s linear ${d.delay}s infinite alternate`
                : `floaty ${d.dur}s ease-in-out ${d.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
