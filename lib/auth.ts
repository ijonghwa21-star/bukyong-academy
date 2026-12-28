import 'server-only';
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { query, tx } from './db';
import { Notice } from './notice';

const COOKIE = 'bka_admin';
const DAYS = 7;
const sha = (s: string) => createHash('sha256').update(s).digest('hex');
const hash = (pw: string, salt = randomBytes(16).toString('hex')) => `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`;

export async function hasPassword() { return (await query(`select 1 from settings where key = 'password'`)).length > 0; }
export async function checkPassword(pw: string) {
  const r = await query<{ value: string }>(`select value from settings where key = 'password'`);
  const saved = r[0]?.value ?? hash(randomBytes(16).toString('hex'));
  return timingSafeEqual(Buffer.from(hash(pw.slice(0, 200), saved.split(':')[0])), Buffer.from(saved)) && r.length > 0;
}
export async function setPassword(pw: string) {
  await query(`insert into settings values ('password', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(hash(pw))]);
  await query('delete from sessions');
}
/** 비밀번호를 정할 때 코드가 필요한가. 이 컴퓨터에서 개발 모드로 처음 정할 때만 코드 없이 된다 */
export const setupNeedsCode = () => process.env.NODE_ENV === 'production' || !!process.env.ADMIN_SETUP_CODE;
export const setupReady = () => !setupNeedsCode() || (process.env.ADMIN_SETUP_CODE ?? '').length >= 12;
export const checkSetupCode = (code: string) => setupReady() && (!setupNeedsCode() || timingSafeEqual(Buffer.from(sha(code)), Buffer.from(sha(process.env.ADMIN_SETUP_CODE!))));

export async function startSession() {
  const token = randomBytes(32).toString('hex');
  await query('delete from sessions where expires < now()');
  await query(`insert into sessions values ($1, now() + interval '${DAYS} days')`, [sha(token)]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: !!process.env.VERCEL, path: '/', maxAge: DAYS * 86400 });
}
export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query('delete from sessions where token_hash = $1', [sha(token)]);
  jar.delete(COOKIE);
}
export const isAdmin = cache(async () => {
  const token = (await cookies()).get(COOKIE)?.value;
  return !!token && (await query('select 1 from sessions where token_hash = $1 and expires > now()', [sha(token)])).length > 0;
});
export class LoginRequired extends Error {}
/** 관리자용 작업은 모두 이 확인을 먼저 거친다 */
export async function requireAdmin() { if (!(await isAdmin())) throw new LoginRequired('로그인이 끝났습니다. 다시 로그인해 주세요.'); }

const who = async () => { const h = await headers(); return sha(h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0] || 'local').slice(0, 32); };
const TRIES = 5; const LOCK = 15;
/** 비밀번호나 설정 코드를 확인한다. 같은 곳에서 5번 틀리면 15분 동안 맞는 값도 받지 않는다.
    확인하기 전에 먼저 한 번으로 세고 맞으면 지우므로, 여러 요청을 한꺼번에 보내도 5번을 넘길 수 없다 */
export async function guess(label: string, check: () => boolean | Promise<boolean>) {
  const key = `guess:${await who()}`; const lock = `lock:${key}`;
  const s = await tx(async (run) => {
    await run('select pg_advisory_xact_lock(hashtext($1))', [key]);
    await run(`delete from hits where at < now() - interval '1 day'`);
    const l = await run<{ left: number }>(`select ceil(extract(epoch from max(at) + interval '${LOCK} minutes' - now()) / 60)::int as left from hits where key = $1 and at > now() - interval '${LOCK} minutes' having count(*) > 0`, [lock]);
    if (l[0]) return { left: l[0].left, n: 0 };
    await run('insert into hits (key) values ($1)', [key]);
    const [{ n }] = await run<{ n: number }>(`select count(*)::int n from hits where key = $1 and at > now() - interval '${LOCK} minutes'`, [key]);
    if (n >= TRIES) { await run('insert into hits (key) values ($1)', [lock]); await run('delete from hits where key = $1', [key]); }
    return { left: 0, n };
  });
  if (s.left) throw new Notice(`여러 번 틀려서 잠겨 있습니다. ${s.left}분 뒤에 다시 시도해 주세요.`);
  if (await check()) { await query('delete from hits where key = any($1::text[])', [[key, lock]]); return; }
  throw new Notice(s.n >= TRIES ? `${label} ${TRIES}번 틀려서 ${LOCK}분 동안 잠갔습니다. ${LOCK}분 뒤에 다시 시도해 주세요.` : `${label} 맞지 않습니다. ${TRIES - s.n}번 더 틀리면 ${LOCK}분 동안 잠깁니다.`);
}

/** 같은 곳에서 짧은 시간에 여러 번 시도하는 것을 막는다 */
export async function tooMany(kind: string, limit: number, minutes: number) {
  const key = `${kind}:${await who()}`;
  await query(`delete from hits where at < now() - interval '1 day'`);
  const r = await query<{ n: number }>(`with add as (insert into hits (key) values ($1)) select count(*)::int n from hits where key = $1 and at > now() - make_interval(mins => $2)`, [key, minutes]);
  return r[0].n >= limit;
}
