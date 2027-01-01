import { getSql } from '@/db';
import { SHIFT_META, SHIFT_ROW, type ShiftId } from '@/lib/shifts';

export type ScheduleDTO = {
  id: number;
  date: string;
  weekdayJp: string | null;
  shiftJp: string;
  shiftId: string;
  timeStart: string | null;
  timeEnd: string | null;
  note: string;
  department: string;
};

type DbRow = {
  id: number;
  date: string | Date;
  weekday_jp: string | null;
  shift_jp: string;
  shift_id: string;
  time_start: string | null;
  time_end: string | null;
  note: string | null;
  department: string | null;
};

function asDateString(value: string | Date): string {
  if (typeof value === 'string') {
    // "2026-07-01" or "2026-07-01T00:00:00.000Z"
    return value.slice(0, 10);
  }
  const y = value.getUTCFullYear();
  const m = String(value.getUTCMonth() + 1).padStart(2, '0');
  const d = String(value.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function asTimeString(value: string | null): string | null {
  if (!value) return null;
  // "09:00:00" | "09:00:00.000" | "09:00"
  return value.slice(0, 8);
}

function toDTO(row: DbRow): ScheduleDTO {
  return {
    id: Number(row.id),
    date: asDateString(row.date),
    weekdayJp: row.weekday_jp,
    shiftJp: row.shift_jp,
    shiftId: row.shift_id,
    timeStart: asTimeString(row.time_start),
    timeEnd: asTimeString(row.time_end),
    note: row.note ?? '',
    department: row.department ?? '',
  };
}

function monthBounds(year: number, month: number) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const end = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  return { start, end };
}

export async function getSchedulesByMonth(year: number, month: number): Promise<ScheduleDTO[]> {
  const sql = getSql();
  const { start, end } = monthBounds(year, month);

  // Raw SQL via neon http — more reliable than query-builder edge cases on DATE
  const rows = (await sql`
    SELECT
      id,
      date,
      weekday_jp,
      shift_jp,
      shift_id,
      time_start::text AS time_start,
      time_end::text AS time_end,
      note,
      department
    FROM schedules
    WHERE date >= ${start}::date
      AND date <= ${end}::date
    ORDER BY date ASC
  `) as DbRow[];

  return rows.map(toDTO);
}

export async function getAllSchedules(): Promise<ScheduleDTO[]> {
  const sql = getSql();
  const rows = (await sql`
    SELECT
      id,
      date,
      weekday_jp,
      shift_jp,
      shift_id,
      time_start::text AS time_start,
      time_end::text AS time_end,
      note,
      department
    FROM schedules
    ORDER BY date ASC
  `) as DbRow[];
  return rows.map(toDTO);
}

export async function getNearestMonthWithData(
  year: number,
  month: number,
): Promise<{ year: number; month: number; schedules: ScheduleDTO[] }> {
  const primary = await getSchedulesByMonth(year, month);
  if (primary.length) return { year, month, schedules: primary };

  // Prefer 2026 months that we seeded
  const candidates: Array<[number, number]> = [
    [2026, 7],
    [2026, 5],
    [2026, 4],
    [2026, 3],
    [2026, 2],
    [2026, 1],
    [year, month === 1 ? 12 : month - 1],
    [year, month === 12 ? 1 : month + 1],
  ];

  for (const [y, m] of candidates) {
    const rows = await getSchedulesByMonth(y, m);
    if (rows.length) return { year: y, month: m, schedules: rows };
  }

  return { year, month, schedules: [] };
}

export async function upsertSchedule(input: {
  date: string;
  weekdayJp?: string | null;
  shiftJp: string;
  shiftId: string;
  timeStart?: string | null;
  timeEnd?: string | null;
  note?: string;
  department?: string;
}) {
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO schedules (
      date, weekday_jp, shift_jp, shift_id, time_start, time_end, note, department, updated_at
    ) VALUES (
      ${input.date}::date,
      ${input.weekdayJp ?? null},
      ${input.shiftJp},
      ${input.shiftId},
      ${input.timeStart ?? null},
      ${input.timeEnd ?? null},
      ${input.note ?? ''},
      ${input.department ?? ''},
      NOW()
    )
    ON CONFLICT (date) DO UPDATE SET
      weekday_jp = EXCLUDED.weekday_jp,
      shift_jp = EXCLUDED.shift_jp,
      shift_id = EXCLUDED.shift_id,
      time_start = EXCLUDED.time_start,
      time_end = EXCLUDED.time_end,
      note = EXCLUDED.note,
      department = EXCLUDED.department,
      updated_at = NOW()
    RETURNING
      id,
      date,
      weekday_jp,
      shift_jp,
      shift_id,
      time_start::text AS time_start,
      time_end::text AS time_end,
      note,
      department
  `) as DbRow[];

  return toDTO(rows[0]);
}

/** Changes one day's shift. The department comes from that day, or else from the nearest earlier day. */
export async function setShift(date: string, shiftId: ShiftId) {
  const rows = (await getSql()`
    SELECT department FROM schedules WHERE date <= ${date}::date ORDER BY date DESC LIMIT 1
  `) as Array<{ department: string | null }>;
  return upsertSchedule({
    date,
    weekdayJp: '日月火水木金土'[new Date(`${date}T00:00:00Z`).getUTCDay()],
    shiftJp: SHIFT_META[shiftId].labelJp,
    shiftId,
    ...SHIFT_ROW[shiftId],
    department: rows[0]?.department ?? '',
  });
}
