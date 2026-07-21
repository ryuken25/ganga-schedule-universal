import 'dotenv/config';
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { neon } from '@neondatabase/serverless';

type SeedRow = {
  date: string;
  weekday_jp: string | null;
  shift_jp: string;
  shift_id: string;
  time_start: string | null;
  time_end: string | null;
  note: string;
  department?: string;
};

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL missing');
  const sql = neon(url);

  await sql`
    CREATE TABLE IF NOT EXISTS schedules (
      id SERIAL PRIMARY KEY,
      date DATE NOT NULL UNIQUE,
      weekday_jp VARCHAR(10),
      shift_jp VARCHAR(50) NOT NULL,
      shift_id VARCHAR(20) NOT NULL,
      time_start TIME,
      time_end TIME,
      note TEXT DEFAULT '',
      department VARCHAR(100) DEFAULT '',
      created_at TIMESTAMPTZ DEFAULT NOW(),
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_schedules_date ON schedules(date)`;

  const seedPath = resolve(process.cwd(), 'data/schedules.seed.json');
  const rows = JSON.parse(readFileSync(seedPath, 'utf8')) as SeedRow[];
  console.log(`Seeding ${rows.length} rows…`);

  let upserted = 0;
  for (const r of rows) {
    await sql`
      INSERT INTO schedules (date, weekday_jp, shift_jp, shift_id, time_start, time_end, note, department, updated_at)
      VALUES (
        ${r.date},
        ${r.weekday_jp},
        ${r.shift_jp},
        ${r.shift_id},
        ${r.time_start},
        ${r.time_end},
        ${r.note || ''},
        ${r.department || ''},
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
    `;
    upserted += 1;
  }

  const count = await sql`SELECT COUNT(*)::int AS c FROM schedules`;
  console.log(`Done. upserted=${upserted} total=${count[0].c}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
