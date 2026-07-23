import 'dotenv/config';
import { neon } from '@neondatabase/serverless';

// Mirrors scripts/seed.ts: import the neon driver directly so this runs under
// `tsx` (the `@/db` path alias is not resolved in standalone scripts).
async function main() {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) throw new Error('DATABASE_URL missing');
  const sql = neon(url);

  console.log('Creating user_prefs…');
  await sql`
    CREATE TABLE IF NOT EXISTS user_prefs (
      id TEXT PRIMARY KEY,
      season_override TEXT DEFAULT 'auto',
      lang TEXT DEFAULT 'jp',
      view_mode TEXT DEFAULT 'shift',
      layout_pref TEXT DEFAULT 'auto',
      particle_density REAL DEFAULT 1,
      decorations BOOLEAN DEFAULT TRUE,
      updated_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;

  console.log('Creating gomi_rules…');
  await sql`
    CREATE TABLE IF NOT EXISTS gomi_rules (
      id SERIAL PRIMARY KEY,
      kind TEXT NOT NULL,
      day_of_week INTEGER NOT NULL,
      week_of_month INTEGER,
      active BOOLEAN DEFAULT TRUE
    )
  `;

  console.log('Creating weather_cache…');
  await sql`
    CREATE TABLE IF NOT EXISTS weather_cache (
      id SERIAL PRIMARY KEY,
      lat REAL NOT NULL,
      lon REAL NOT NULL,
      kind TEXT NOT NULL,
      payload JSONB,
      fetched_at TIMESTAMPTZ DEFAULT NOW()
    )
  `;
  await sql`
    CREATE INDEX IF NOT EXISTS idx_weather_cache_lookup
    ON weather_cache (kind, lat, lon, fetched_at DESC)
  `;

  // Seed default garbage rules only when the table is empty, so re-running
  // the migration stays idempotent (gomi_rules has no natural unique key).
  const existing = await sql`SELECT COUNT(*)::int AS c FROM gomi_rules`;
  if (existing[0].c === 0) {
    console.log('Seeding gomi_rules defaults…');
    // day_of_week: 0 Sun … 6 Sat (JS getDay convention, matches lib/garbage.ts)
    const rules: Array<{ kind: string; dow: number; wom: number | null }> = [
      { kind: 'burn', dow: 1, wom: null }, // Monday, every week
      { kind: 'burn', dow: 4, wom: null }, // Thursday, every week
      { kind: 'plastic', dow: 3, wom: null }, // Wednesday, every week
      { kind: 'can', dow: 2, wom: 2 }, // Tuesday, week 2
      { kind: 'can', dow: 2, wom: 4 }, // Tuesday, week 4
      { kind: 'nonburn', dow: 5, wom: 4 }, // Friday, week 4
    ];
    for (const r of rules) {
      await sql`
        INSERT INTO gomi_rules (kind, day_of_week, week_of_month, active)
        VALUES (${r.kind}, ${r.dow}, ${r.wom}, TRUE)
      `;
    }
    console.log(`Inserted ${rules.length} gomi_rules.`);
  } else {
    console.log(`gomi_rules already has ${existing[0].c} rows — skipping seed.`);
  }

  console.log('Migration complete.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
