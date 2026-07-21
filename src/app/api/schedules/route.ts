import { NextRequest, NextResponse } from 'next/server';
import { getSchedulesByMonth } from '@/lib/schedule-service';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const year = Number(searchParams.get('year') || new Date().getFullYear());
    const month = Number(searchParams.get('month') || new Date().getMonth() + 1);

    if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
      return NextResponse.json({ ok: false, error: 'Invalid year/month' }, { status: 400 });
    }

    const data = await getSchedulesByMonth(year, month);
    return NextResponse.json({
      ok: true,
      year,
      month,
      count: data.length,
      schedules: data,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'DB error';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
