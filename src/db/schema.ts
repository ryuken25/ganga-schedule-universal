import {
  date,
  pgTable,
  serial,
  text,
  time,
  timestamp,
  varchar,
} from 'drizzle-orm/pg-core';

export const schedules = pgTable('schedules', {
  id: serial('id').primaryKey(),
  date: date('date').notNull().unique(),
  weekdayJp: varchar('weekday_jp', { length: 10 }),
  shiftJp: varchar('shift_jp', { length: 50 }).notNull(),
  shiftId: varchar('shift_id', { length: 20 }).notNull(),
  timeStart: time('time_start'),
  timeEnd: time('time_end'),
  note: text('note').default('').notNull(),
  department: varchar('department', { length: 100 }).default('').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export type Schedule = typeof schedules.$inferSelect;
export type NewSchedule = typeof schedules.$inferInsert;
