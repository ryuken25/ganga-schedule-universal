import { NextRequest, NextResponse } from 'next/server';
import { deny } from '@/lib/pin-auth';
import { deleteTracker, updateTracker } from '@/lib/tracker-service';
import { parseTracker } from '@/lib/trackers';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

type Ctx = { params: { id: string } };

const fail = (e: unknown) => {
  console.error('[api/trackers/id]', e);
  return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
};
const notFound = () => NextResponse.json({ ok: false, error: 'Not found' }, { status: 404 });

export async function PUT(req: NextRequest, { params }: Ctx) {
  const denied = deny(req, 'admin');
  if (denied) return denied;
  const input = parseTracker(await req.json().catch(() => null), params.id);
  if (!input) return NextResponse.json({ ok: false, error: 'Invalid tracker' }, { status: 400 });
  try {
    if (!(await updateTracker(params.id, input))) return notFound();
    return NextResponse.json({ ok: true, tracker: { id: params.id, ...input } });
  } catch (e) {
    return fail(e);
  }
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const denied = deny(req, 'admin');
  if (denied) return denied;
  try {
    return (await deleteTracker(params.id)) ? NextResponse.json({ ok: true }) : notFound();
  } catch (e) {
    return fail(e);
  }
}
