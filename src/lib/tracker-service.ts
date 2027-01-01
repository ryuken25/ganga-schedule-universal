import { randomBytes } from 'crypto';
import { getSql } from '@/db';
import { PRESETS, type Marks, type Tracker, type TrackerInput } from '@/lib/trackers';

let ready: Promise<void> | null = null;

/** Creates the tables and the starting sheets once per server instance. */
function ensure() {
  ready ??= create().catch((e) => { ready = null; throw e; });
  return ready;
}

async function create() {
  const sql = getSql();
  const starters = JSON.stringify(
    PRESETS.map((p, i) => ({
      id: p.id, kind: p.kind, icon: p.icon, position: i,
      options: p.options.map(({ id, color }) => ({ id, color, label: null })),
    })),
  );
  // One transaction under a lock: two cold starts at once would otherwise race.
  await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(716204)`,
    sql`CREATE TABLE IF NOT EXISTS trackers (
      id TEXT PRIMARY KEY,
      title TEXT,
      kind TEXT NOT NULL DEFAULT 'color',
      icon TEXT NOT NULL,
      options JSONB NOT NULL,
      position INTEGER NOT NULL,
      deleted_at TIMESTAMPTZ,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`,
    sql`CREATE TABLE IF NOT EXISTS tracker_marks (
      tracker_id TEXT NOT NULL REFERENCES trackers(id),
      date DATE NOT NULL,
      option_id TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (tracker_id, date)
    )`,
    // Databases from before ticked sheets have no hangout row yet: move them over once.
    sql`ALTER TABLE trackers ADD COLUMN IF NOT EXISTS kind TEXT NOT NULL DEFAULT 'color'`,
    sql`UPDATE trackers SET
        kind = CASE WHEN id = 'cry' THEN 'check' ELSE kind END,
        options = CASE WHEN id = 'cry' THEN jsonb_path_query_array(options, '$[*] ? (@.id == "yes")') ELSE options END,
        position = CASE id WHEN 'mood' THEN 0 WHEN 'cry' THEN 1 ELSE position + 2 END
      WHERE NOT EXISTS (SELECT 1 FROM trackers WHERE id = 'hangout')`,
    // Deleted sheets keep their row, so this never brings one back.
    sql`INSERT INTO trackers (id, kind, icon, options, position)
      SELECT x.id, x.kind, x.icon, x.options, x.position
      FROM jsonb_to_recordset(${starters}::jsonb) AS x(id TEXT, kind TEXT, icon TEXT, options JSONB, position INTEGER)
      ON CONFLICT (id) DO NOTHING`,
  ]);
}

export async function listTrackers(): Promise<Tracker[]> {
  await ensure();
  return (await getSql()`
    SELECT id, kind, title, icon, options FROM trackers WHERE deleted_at IS NULL ORDER BY position, id
  `) as Tracker[];
}

export async function marksForYear(year: number): Promise<Marks> {
  await ensure();
  const rows = (await getSql()`
    SELECT tracker_id, date::text AS date, option_id FROM tracker_marks
    WHERE date >= ${`${year}-01-01`}::date AND date <= ${`${year}-12-31`}::date
  `) as Array<{ tracker_id: string; date: string; option_id: string }>;
  const out: Marks = {};
  for (const r of rows) (out[r.tracker_id] ??= {})[r.date] = r.option_id;
  return out;
}

/** False when the tracker or the option no longer exists. */
export async function setMark(trackerId: string, date: string, optionId: string | null): Promise<boolean> {
  await ensure();
  const sql = getSql();
  if (optionId === null) {
    await sql`DELETE FROM tracker_marks WHERE tracker_id = ${trackerId} AND date = ${date}::date`;
    return true;
  }
  const rows = (await sql`
    INSERT INTO tracker_marks (tracker_id, date, option_id)
    SELECT id, ${date}::date, ${optionId}::text FROM trackers
    WHERE id = ${trackerId} AND deleted_at IS NULL
      AND options @> jsonb_build_array(jsonb_build_object('id', ${optionId}::text))
    ON CONFLICT (tracker_id, date) DO UPDATE SET option_id = EXCLUDED.option_id, updated_at = NOW()
    RETURNING date
  `) as unknown[];
  return rows.length > 0;
}

export async function createTracker(t: TrackerInput): Promise<Tracker> {
  await ensure();
  const id = `t_${randomBytes(6).toString('hex')}`;
  await getSql()`
    INSERT INTO trackers (id, kind, title, icon, options, position)
    SELECT ${id}, ${t.kind}, ${t.title}, ${t.icon}, ${JSON.stringify(t.options)}::jsonb, COALESCE(MAX(position), -1) + 1 FROM trackers
  `;
  return { id, ...t };
}

export async function updateTracker(id: string, t: TrackerInput): Promise<boolean> {
  await ensure();
  const rows = (await getSql()`
    UPDATE trackers SET kind = ${t.kind}, title = ${t.title}, icon = ${t.icon}, options = ${JSON.stringify(t.options)}::jsonb, updated_at = NOW()
    WHERE id = ${id} AND deleted_at IS NULL RETURNING id
  `) as unknown[];
  return rows.length > 0;
}

/** Hides the sheet. Its marks stay in the database. */
export async function deleteTracker(id: string): Promise<boolean> {
  await ensure();
  const rows = (await getSql()`
    UPDATE trackers SET deleted_at = NOW() WHERE id = ${id} AND deleted_at IS NULL RETURNING id
  `) as unknown[];
  return rows.length > 0;
}
