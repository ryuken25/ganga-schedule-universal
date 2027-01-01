import { NextRequest, NextResponse } from 'next/server';
import { deny } from '@/lib/pin-auth';
import { setMark } from '@/lib/tracker-service';
import { isDate } from '@/lib/trackers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function PUT(req: NextRequest) {
  const denied = deny(req, 'admin');
  if (denied) return denied;
  const b = await req.json().catch(() => null);
  const optionOk = b?.optionId === null || typeof b?.optionId === 'string';
  if (typeof b?.trackerId !== 'string' || !isDate(b?.date) || !optionOk) {
    return NextResponse.json({ ok: false, error: 'Invalid mark' }, { status: 400 });
  }
  try {
    const saved = await setMark(b.trackerId, b.date, b.optionId);
    return saved
      ? NextResponse.json({ ok: true })
      : NextResponse.json({ ok: false, error: 'Not found' }, { status: 404 });
  } catch (e) {
    console.error('[api/trackers/marks]', e);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}
