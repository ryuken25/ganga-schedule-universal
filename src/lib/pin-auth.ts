import { createHash, createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import { getSql } from '@/db';

export type Role = 'viewer' | 'admin';

export const PIN_COOKIE = 'gg_pin';
export const PIN_MAX_AGE = 60 * 60 * 24 * 365;

const MAX_TRIES = 10;
const WINDOW_MINUTES = 15;

// The repo is public, so the PINs and the signing key only live in env vars.
function config() {
  const viewer = process.env.VIEWER_PIN?.trim();
  const admin = process.env.ADMIN_PIN?.trim();
  const secret = process.env.PIN_SECRET?.trim();
  if (!viewer || !admin || !secret) return null;
  return { viewer, admin, secret };
}

export const pinConfigured = () => config() !== null;

function same(a: string, b: string) {
  const ha = createHash('sha256').update(a).digest();
  const hb = createHash('sha256').update(b).digest();
  return timingSafeEqual(ha, hb);
}

// The PIN is part of the signed text, so changing a PIN signs its holders out.
function sign(role: Role, exp: number, c: NonNullable<ReturnType<typeof config>>) {
  return createHmac('sha256', c.secret).update(`${role}.${exp}.${c[role]}`).digest('base64url');
}

export function roleForPin(pin: string): Role | null {
  const c = config();
  if (!c) return null;
  if (same(pin, c.admin)) return 'admin';
  if (same(pin, c.viewer)) return 'viewer';
  return null;
}

export function createToken(role: Role) {
  const c = config();
  if (!c) throw new Error('PIN is not configured');
  const exp = Math.floor(Date.now() / 1000) + PIN_MAX_AGE;
  return `${role}.${exp}.${sign(role, exp, c)}`;
}

function readToken(token: string | undefined): Role | null {
  const c = config();
  if (!c || !token) return null;
  const [role, expRaw, sig] = token.split('.');
  const exp = Number(expRaw);
  if ((role !== 'viewer' && role !== 'admin') || !sig || !Number.isInteger(exp)) return null;
  if (exp < Date.now() / 1000) return null;
  return same(sig, sign(role, exp, c)) ? role : null;
}

export function currentRole(): Role | null {
  return readToken(cookies().get(PIN_COOKIE)?.value);
}

/** Scripts that add shifts send the long admin password instead of a cookie. */
export function hasAdminPassword(req: NextRequest) {
  const expected = process.env.ADMIN_PASSWORD || '';
  return expected !== '' && same(req.headers.get('x-admin-password') || '', expected);
}

/** Returns an error response when the caller may not continue, otherwise null. */
export function deny(req: NextRequest, need: Role): NextResponse | null {
  if (hasAdminPassword(req)) return null;
  const role = currentRole();
  if (!role) return NextResponse.json({ ok: false, error: 'PIN required' }, { status: 401 });
  if (need === 'admin' && role !== 'admin') {
    return NextResponse.json({ ok: false, error: 'Admin PIN required' }, { status: 403 });
  }
  return null;
}

let tableReady: Promise<unknown> | null = null;
function ensureTable() {
  const sql = getSql();
  tableReady ??= sql`
    CREATE TABLE IF NOT EXISTS pin_attempts (
      ip_hash TEXT PRIMARY KEY,
      tries INTEGER NOT NULL,
      window_start TIMESTAMPTZ NOT NULL
    )
  `.catch((e) => { tableReady = null; throw e; });
  return tableReady;
}

function ipHash(req: NextRequest) {
  const ip = (req.headers.get('x-forwarded-for') || 'local').split(',')[0].trim();
  return createHmac('sha256', config()?.secret ?? '').update(ip).digest('base64url');
}

/** Counts the try before the PIN is checked, so parallel guesses all count. */
export async function takeTry(req: NextRequest): Promise<boolean> {
  await ensureTable();
  const sql = getSql();
  const rows = (await sql`
    INSERT INTO pin_attempts AS p (ip_hash, tries, window_start)
    VALUES (${ipHash(req)}, 1, NOW())
    ON CONFLICT (ip_hash) DO UPDATE SET
      tries = CASE WHEN p.window_start < NOW() - make_interval(mins => ${WINDOW_MINUTES}) THEN 1 ELSE p.tries + 1 END,
      window_start = CASE WHEN p.window_start < NOW() - make_interval(mins => ${WINDOW_MINUTES}) THEN NOW() ELSE p.window_start END
    RETURNING tries
  `) as { tries: number }[];
  return rows[0].tries <= MAX_TRIES;
}

export async function clearTries(req: NextRequest) {
  const sql = getSql();
  await sql`DELETE FROM pin_attempts WHERE ip_hash = ${ipHash(req)}`;
}
