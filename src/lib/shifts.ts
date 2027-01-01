export type ShiftId = 'day' | 'night_in' | 'night_out' | 'off' | 'paid_leave';

export const SHIFT_META: Record<
  ShiftId,
  { labelJp: string; labelId: string; color: string; soft: string }
> = {
  day: {
    labelJp: '日勤',
    labelId: 'Shift Siang',
    color: '#4ea8de',
    soft: 'rgba(78, 168, 222, 0.16)',
  },
  night_in: {
    labelJp: '夜勤入',
    labelId: 'Masuk Malam',
    color: '#9b5de5',
    soft: 'rgba(155, 93, 229, 0.16)',
  },
  night_out: {
    labelJp: '夜勤明',
    labelId: 'Selesai Malam',
    color: '#f4a261',
    soft: 'rgba(244, 162, 97, 0.16)',
  },
  off: {
    labelJp: '休み',
    labelId: 'Libur',
    color: '#8d99ae',
    soft: 'rgba(141, 153, 174, 0.16)',
  },
  paid_leave: {
    labelJp: '有給',
    labelId: 'Cuti',
    color: '#e9c46a',
    soft: 'rgba(233, 196, 106, 0.18)',
  },
};

export function formatTimeRange(start?: string | null, end?: string | null) {
  if (!start || !end) return '—';
  const s = start.slice(0, 5);
  const e = end.slice(0, 5);
  return `${s} – ${e}`;
}

export const SHIFT_IDS = Object.keys(SHIFT_META) as ShiftId[];

/** What a day gets when its shift is picked on the site. Same wording as the imported rows. */
export const SHIFT_ROW: Record<ShiftId, { timeStart: string | null; timeEnd: string | null; note: string }> = {
  day: { timeStart: '09:00', timeEnd: '17:30', note: 'Shift Siang' },
  night_in: { timeStart: '16:30', timeEnd: '00:00', note: 'Masuk Shift Malam' },
  night_out: { timeStart: '00:00', timeEnd: '09:30', note: 'Selesai Shift Malam' },
  off: { timeStart: null, timeEnd: null, note: 'Libur' },
  paid_leave: { timeStart: null, timeEnd: null, note: 'Cuti Berbayar' },
};
