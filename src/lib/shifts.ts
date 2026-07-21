export type ShiftId = 'day' | 'night_in' | 'night_out' | 'off' | 'paid_leave';

export const SHIFT_META: Record<
  ShiftId,
  { labelJp: string; labelId: string; color: string; soft: string }
> = {
  day: {
    labelJp: '日勤',
    labelId: 'Shift Siang',
    color: '#38bdf8',
    soft: 'rgba(56, 189, 248, 0.18)',
  },
  night_in: {
    labelJp: '夜勤入',
    labelId: 'Masuk Malam',
    color: '#a78bfa',
    soft: 'rgba(167, 139, 250, 0.2)',
  },
  night_out: {
    labelJp: '夜勤明',
    labelId: 'Selesai Malam',
    color: '#fb923c',
    soft: 'rgba(251, 146, 60, 0.2)',
  },
  off: {
    labelJp: '休み',
    labelId: 'Libur',
    color: '#94a3b8',
    soft: 'rgba(148, 163, 184, 0.18)',
  },
  paid_leave: {
    labelJp: '有給',
    labelId: 'Cuti',
    color: '#fbbf24',
    soft: 'rgba(251, 191, 36, 0.2)',
  },
};

export function formatTimeRange(start?: string | null, end?: string | null) {
  if (!start || !end) return '—';
  const s = start.slice(0, 5);
  const e = end.slice(0, 5);
  return `${s} – ${e}`;
}
