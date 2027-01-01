import { NextRequest, NextResponse } from 'next/server';
import { PIN_COOKIE, PIN_MAX_AGE, clearTries, createToken, pinConfigured, roleForPin, takeTry } from '@/lib/pin-auth';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const cookie = {
  name: PIN_COOKIE,
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export async function POST(req: NextRequest) {
  if (!pinConfigured()) {
    return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 503 });
  }
  const body = await req.json().catch(() => null);
  const pin = typeof body?.pin === 'string' ? body.pin : '';
  try {
    if (!(await takeTry(req))) {
      return NextResponse.json({ ok: false, error: 'too_many' }, { status: 429 });
    }
    const role = roleForPin(pin);
    if (!role) return NextResponse.json({ ok: false, error: 'wrong' }, { status: 401 });
    await clearTries(req);
    const res = NextResponse.json({ ok: true, role });
    res.cookies.set({ ...cookie, value: createToken(role), maxAge: PIN_MAX_AGE });
    return res;
  } catch (e) {
    console.error('[api/pin]', e);
    return NextResponse.json({ ok: false, error: 'server' }, { status: 500 });
  }
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set({ ...cookie, value: '', maxAge: 0 });
  return res;
}
