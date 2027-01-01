import { NextRequest, NextResponse } from 'next/server';
import { getSql } from '@/db';
import { deny } from '@/lib/pin-auth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const DEFAULT_PREFS = {
  id: 'default',
  seasonOverride: 'auto',
  lang: 'jp',
  viewMode: 'shift',
  layoutPref: 'auto',
  particleDensity: 1,
  decorations: true,
  updatedAt: null as string | null,
};

type PrefsRow = {
  id: string;
  season_override: string | null;
  lang: string | null;
  view_mode: string | null;
  layout_pref: string | null;
  particle_density: number | null;
  decorations: boolean | null;
  updated_at: string | null;
};

function toApi(row: PrefsRow) {
  return {
    id: row.id,
    seasonOverride: row.season_override ?? DEFAULT_PREFS.seasonOverride,
    lang: row.lang ?? DEFAULT_PREFS.lang,
    viewMode: row.view_mode ?? DEFAULT_PREFS.viewMode,
    layoutPref: row.layout_pref ?? DEFAULT_PREFS.layoutPref,
    particleDensity: row.particle_density ?? DEFAULT_PREFS.particleDensity,
    decorations: row.decorations ?? DEFAULT_PREFS.decorations,
    updatedAt: row.updated_at,
  };
}

export async function GET(req: NextRequest) {
  const denied = deny(req, 'viewer');
  if (denied) return denied;
  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT * FROM user_prefs WHERE id = 'default' LIMIT 1
    `) as PrefsRow[];
    const prefs = rows[0] ? toApi(rows[0]) : DEFAULT_PREFS;
    return NextResponse.json({ ok: true, prefs });
  } catch {
    // user_prefs may not exist yet (migration not run) — return defaults.
    return NextResponse.json({ ok: true, prefs: DEFAULT_PREFS });
  }
}

export async function PUT(req: NextRequest) {
  const denied = deny(req, 'admin');
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'invalid JSON body' }, { status: 400 });
  }

  try {
    const sql = getSql();

    // Merge incoming fields over current state so a partial PUT never clobbers unset fields.
    const existing = (await sql`
      SELECT * FROM user_prefs WHERE id = 'default' LIMIT 1
    `) as PrefsRow[];
    const current = existing[0] ? toApi(existing[0]) : DEFAULT_PREFS;

    const merged = {
      seasonOverride: (body.seasonOverride as string) ?? current.seasonOverride,
      lang: (body.lang as string) ?? current.lang,
      viewMode: (body.viewMode as string) ?? current.viewMode,
      layoutPref: (body.layoutPref as string) ?? current.layoutPref,
      particleDensity: (body.particleDensity as number) ?? current.particleDensity,
      decorations: (body.decorations as boolean) ?? current.decorations,
    };

    const rows = (await sql`
      INSERT INTO user_prefs (id, season_override, lang, view_mode, layout_pref, particle_density, decorations, updated_at)
      VALUES (
        'default',
        ${merged.seasonOverride},
        ${merged.lang},
        ${merged.viewMode},
        ${merged.layoutPref},
        ${merged.particleDensity},
        ${merged.decorations},
        NOW()
      )
      ON CONFLICT (id) DO UPDATE SET
        season_override = EXCLUDED.season_override,
        lang = EXCLUDED.lang,
        view_mode = EXCLUDED.view_mode,
        layout_pref = EXCLUDED.layout_pref,
        particle_density = EXCLUDED.particle_density,
        decorations = EXCLUDED.decorations,
        updated_at = NOW()
      RETURNING *
    `) as PrefsRow[];

    return NextResponse.json({ ok: true, prefs: toApi(rows[0]) });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'DB error';
    console.error('[api/prefs] PUT', message);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
