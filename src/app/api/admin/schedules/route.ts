import { NextRequest, NextResponse } from 'next/server';
import { upsertSchedule } from '@/lib/schedule-service';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function authorized(req: NextRequest) {
  const header = req.headers.get('x-admin-password') || '';
  const expected = process.env.ADMIN_PASSWORD || '';
  return expected && header === expected;
}

export async function POST(req: NextRequest) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (!body?.date || !body?.shiftJp || !body?.shiftId) {
      return NextResponse.json({ ok: false, error: 'date, shiftJp, shiftId required' }, { status: 400 });
    }
    const row = await upsertSchedule({
      date: body.date,
      weekdayJp: body.weekdayJp ?? null,
      shiftJp: body.shiftJp,
      shiftId: body.shiftId,
      timeStart: body.timeStart ?? null,
      timeEnd: body.timeEnd ?? null,
      note: body.note ?? '',
      department: body.department ?? '',
    });
    return NextResponse.json({ ok: true, schedule: row });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : 'DB error' },
      { status: 500 },
    );
  }
}
