import { NextRequest, NextResponse } from 'next/server';
import { getSql } from '@/db';
import { deny } from '@/lib/pin-auth';

const LAT = 34.8215;
const LON = 135.4290;

const DAILY_URL = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FTokyo&forecast_days=16`;

const CURRENT_URL = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,precipitation&hourly=temperature_2m,precipitation_probability,weather_code&daily=sunrise,sunset,uv_index_max&timezone=Asia%2FTokyo&forecast_days=2`;

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// Private: a shared CDN copy would be served to visitors without a PIN.
const CACHE_HEADER = 'private, max-age=60';

type CacheRow = { payload: unknown; fetched_at: string };

async function readCache(cacheKind: string): Promise<CacheRow | null> {
  try {
    const sql = getSql();
    const rows = (await sql`
      SELECT payload, fetched_at
      FROM weather_cache
      WHERE kind = ${cacheKind} AND lat = ${LAT} AND lon = ${LON}
      ORDER BY fetched_at DESC
      LIMIT 1
    `) as CacheRow[];
    return rows[0] ?? null;
  } catch {
    // weather_cache may not exist yet (migration not run) — fall through to direct fetch.
    return null;
  }
}

async function writeCache(cacheKind: string, payload: unknown) {
  try {
    const sql = getSql();
    await sql`
      INSERT INTO weather_cache (lat, lon, kind, payload, fetched_at)
      VALUES (${LAT}, ${LON}, ${cacheKind}, ${JSON.stringify(payload)}::jsonb, NOW())
    `;
  } catch {
    // Cache write is best-effort; the upstream fetch already succeeded.
  }
}

export async function GET(req: NextRequest) {
  const denied = deny(req, 'viewer');
  if (denied) return denied;
  const kind = req.nextUrl.searchParams.get('kind') || 'daily';

  if (kind !== 'daily' && kind !== 'current') {
    return NextResponse.json({ ok: false, error: 'kind must be daily or current' }, { status: 400 });
  }

  const cacheKind = kind === 'daily' ? 'daily16' : 'current';
  // The daily payload also carries the live `current` reading the header chip
  // shows, so it can't be held as long as the forecast alone would allow.
  const maxAgeMs = (kind === 'daily' ? 20 : 15) * 60 * 1000;
  const url = kind === 'daily' ? DAILY_URL : CURRENT_URL;

  const cached = await readCache(cacheKind);

  if (cached) {
    const age = Date.now() - new Date(cached.fetched_at).getTime();
    if (age < maxAgeMs) {
      return NextResponse.json(
        { ok: true, kind, stale: false, fetchedAt: cached.fetched_at, data: cached.payload },
        { headers: { 'Cache-Control': CACHE_HEADER } },
      );
    }
  }

  try {
    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) throw new Error(`Open-Meteo responded ${res.status}`);
    const data = await res.json();
    await writeCache(cacheKind, data);
    return NextResponse.json(
      { ok: true, kind, stale: false, fetchedAt: new Date().toISOString(), data },
      { headers: { 'Cache-Control': CACHE_HEADER } },
    );
  } catch (e) {
    if (cached) {
      // Upstream failed but we have older cached data — serve it flagged stale.
      return NextResponse.json(
        { ok: true, kind, stale: true, fetchedAt: cached.fetched_at, data: cached.payload },
        { headers: { 'Cache-Control': CACHE_HEADER } },
      );
    }
    const message = e instanceof Error ? e.message : 'weather fetch failed';
    console.error('[api/weather]', message);
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
