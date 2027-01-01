import { NextRequest, NextResponse } from 'next/server';
import { deny } from '@/lib/pin-auth';
import { createTracker, listTrackers, marksForYear } from '@/lib/tracker-service';
import { parseTracker } from '@/lib/trackers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const fail = (e: unknown) => {
  console.error('[api/trackers]', e);
  return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
};

export async function GET(req: NextRequest) {
  const denied = deny(req, 'viewer');
  if (denied) return denied;
  const year = Number(req.nextUrl.searchParams.get('year'));
  if (!Number.isInteger(year) || year < 2000 || year > 2099) {
    return NextResponse.json({ ok: false, error: 'Invalid year' }, { status: 400 });
  }
  try {
    const [trackers, marks] = await Promise.all([listTrackers(), marksForYear(year)]);
    return NextResponse.json({ ok: true, year, trackers, marks }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (e) {
    return fail(e);
  }
}

export async function POST(req: NextRequest) {
  const denied = deny(req, 'admin');
  if (denied) return denied;
  const input = parseTracker(await req.json().catch(() => null), '');
  if (!input) return NextResponse.json({ ok: false, error: 'Invalid tracker' }, { status: 400 });
  try {
    return NextResponse.json({ ok: true, tracker: await createTracker(input) });
  } catch (e) {
    return fail(e);
  }
}
