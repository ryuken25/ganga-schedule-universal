import { NextRequest, NextResponse } from 'next/server';
import { deny } from '@/lib/pin-auth';
import { getNearestMonthWithData, getSchedulesByMonth, setShift } from '@/lib/schedule-service';
import { SHIFT_IDS } from '@/lib/shifts';
import { isDate } from '@/lib/trackers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const revalidate = 0;

export async function GET(req: NextRequest) {
  const denied = deny(req, 'viewer');
  if (denied) return denied;
  try {
    const { searchParams } = new URL(req.url);
    const now = new Date();
    const year = Number(searchParams.get('year') || now.getFullYear());
    const month = Number(searchParams.get('month') || now.getMonth() + 1);
    const nearest = searchParams.get('nearest') === '1';

    if (!Number.isFinite(year) || !Number.isFinite(month) || month < 1 || month > 12) {
      return NextResponse.json({ ok: false, error: 'Invalid year/month' }, { status: 400 });
    }

    const payload = nearest
      ? await getNearestMonthWithData(year, month)
      : {
          year,
          month,
          schedules: await getSchedulesByMonth(year, month),
        };

    return NextResponse.json(
      {
        ok: true,
        year: payload.year,
        month: payload.month,
        count: payload.schedules.length,
        schedules: payload.schedules,
      },
      {
        headers: {
          'Cache-Control': 'no-store, max-age=0',
        },
      },
    );
  } catch (e) {
    const message = e instanceof Error ? e.message : 'DB error';
    console.error('[api/schedules]', message);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const denied = deny(req, 'admin');
  if (denied) return denied;
  const b = await req.json().catch(() => null);
  if (!isDate(b?.date) || !SHIFT_IDS.includes(b?.shiftId)) {
    return NextResponse.json({ ok: false, error: 'Invalid shift' }, { status: 400 });
  }
  try {
    return NextResponse.json({ ok: true, schedule: await setShift(b.date, b.shiftId) });
  } catch (e) {
    console.error('[api/schedules] PUT', e);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}
