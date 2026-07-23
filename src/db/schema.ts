import {
  boolean,
  date,
  integer,
  jsonb,
  pgTable,
  real,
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

export const userPrefs = pgTable('user_prefs', {
  id: text('id').primaryKey(), // 'default' for single-user
  seasonOverride: text('season_override').default('auto'),
  lang: text('lang').default('jp'),
  viewMode: text('view_mode').default('shift'),
  layoutPref: text('layout_pref').default('auto'),
  particleDensity: real('particle_density').default(1),
  decorations: boolean('decorations').default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export type UserPrefs = typeof userPrefs.$inferSelect;
export type NewUserPrefs = typeof userPrefs.$inferInsert;

export const gomiRules = pgTable('gomi_rules', {
  id: serial('id').primaryKey(),
  kind: text('kind').notNull(), // 'burn'|'plastic'|'can'|'nonburn'
  dayOfWeek: integer('day_of_week').notNull(), // 0 Sun ... 6 Sat
  weekOfMonth: integer('week_of_month'), // nullable: null = every week
  active: boolean('active').default(true),
});

export type GomiRule = typeof gomiRules.$inferSelect;
export type NewGomiRule = typeof gomiRules.$inferInsert;

export const weatherCache = pgTable('weather_cache', {
  id: serial('id').primaryKey(),
  lat: real('lat').notNull(),
  lon: real('lon').notNull(),
  kind: text('kind').notNull(), // 'daily16' | 'current'
  payload: jsonb('payload'),
  fetchedAt: timestamp('fetched_at', { withTimezone: true }).defaultNow(),
});

export type WeatherCache = typeof weatherCache.$inferSelect;
export type NewWeatherCache = typeof weatherCache.$inferInsert;
