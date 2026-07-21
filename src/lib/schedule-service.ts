import { and, asc, eq, gte, lte } from 'drizzle-orm';
import { getDb } from '@/db';
import { schedules, type Schedule } from '@/db/schema';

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

function toDTO(row: Schedule): ScheduleDTO {
  return {
    id: row.id,
    date: row.date,
    weekdayJp: row.weekdayJp,
    shiftJp: row.shiftJp,
    shiftId: row.shiftId,
    timeStart: row.timeStart,
    timeEnd: row.timeEnd,
    note: row.note ?? '',
    department: row.department ?? '',
  };
}

function monthBounds(year: number, month: number) {
  const start = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const end = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  return { start, end };
}

export async function getSchedulesByMonth(year: number, month: number): Promise<ScheduleDTO[]> {
  const db = getDb();
  const { start, end } = monthBounds(year, month);
  const rows = await db
    .select()
    .from(schedules)
    .where(and(gte(schedules.date, start), lte(schedules.date, end)))
    .orderBy(asc(schedules.date));
  return rows.map(toDTO);
}

export async function getAllSchedules(): Promise<ScheduleDTO[]> {
  const db = getDb();
  const rows = await db.select().from(schedules).orderBy(asc(schedules.date));
  return rows.map(toDTO);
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
  const db = getDb();
  const existing = await db.select().from(schedules).where(eq(schedules.date, input.date)).limit(1);
  if (existing[0]) {
    const [row] = await db
      .update(schedules)
      .set({
        weekdayJp: input.weekdayJp ?? existing[0].weekdayJp,
        shiftJp: input.shiftJp,
        shiftId: input.shiftId,
        timeStart: input.timeStart ?? null,
        timeEnd: input.timeEnd ?? null,
        note: input.note ?? '',
        department: input.department ?? '',
        updatedAt: new Date(),
      })
      .where(eq(schedules.date, input.date))
      .returning();
    return toDTO(row);
  }
  const [row] = await db
    .insert(schedules)
    .values({
      date: input.date,
      weekdayJp: input.weekdayJp ?? null,
      shiftJp: input.shiftJp,
      shiftId: input.shiftId,
      timeStart: input.timeStart ?? null,
      timeEnd: input.timeEnd ?? null,
      note: input.note ?? '',
      department: input.department ?? '',
    })
    .returning();
  return toDTO(row);
}
