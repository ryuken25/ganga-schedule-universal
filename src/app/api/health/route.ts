import { NextResponse } from 'next/server';
import { getSql } from '@/db';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET() {
  try {
    const sql = getSql();
    const rows = await sql`SELECT COUNT(*)::int AS c FROM schedules`;
    const list = Array.isArray(rows) ? rows : [];
    const first = list[0] as { c?: number } | undefined;
    return NextResponse.json({
      ok: true,
      database: true,
      schedules: first?.c ?? 0,
      now: new Date().toISOString(),
    });
  } catch (e) {
    return NextResponse.json(
      {
        ok: false,
        database: false,
        error: e instanceof Error ? e.message : 'DB error',
      },
      { status: 500 },
    );
  }
}
