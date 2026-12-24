import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { del, get, put } from '@vercel/blob';
import { query, type Runner } from './db';

/* 사진은 모두 비공개 저장소에 두고, 공개 여부는 /photo/[id] 에서 확인한 뒤 내보낸다 */
const cloud = () => !!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const local = (p: string) => path.join(/*turbopackIgnore: true*/ process.cwd(), process.env.LOCAL_DATA_DIR || '.data', p);
function needStore() { if (!cloud() && process.env.VERCEL) throw new Error('사진 저장소가 연결되지 않았습니다. 버셀 프로젝트의 Storage 에서 Blob 을 연결해 주세요.'); }

export function photoType(b: Buffer): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (b.length < 12) return null;
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'image/png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}
export async function savePhoto(buf: Buffer, link: { submission_id?: number; sort?: number } = {}) {
  const type = photoType(buf);
  if (!type) throw new Error('사진 파일(JPG, PNG, WEBP)만 올릴 수 있습니다.');
  needStore();
  const id = randomBytes(16).toString('hex');
  const p = `photos/${id}.${type.split('/')[1]}`;
  if (cloud()) await put(p, buf, { access: 'private', contentType: type, addRandomSuffix: false });
  else { await mkdir(local('photos'), { recursive: true }); await writeFile(local(p), buf); }
  await query('insert into photos (id, path, type, submission_id, sort) values ($1, $2, $3, $4, $5)', [id, p, type, link.submission_id ?? null, link.sort ?? 0]);
  return id;
}
export async function readPhoto(p: string): Promise<BodyInit | null> {
  needStore();
  if (cloud()) { const r = await get(p, { access: 'private' }); return r?.stream ?? null; }
  return readFile(local(p)).then((b) => new Uint8Array(b), () => null);
}
/** 매물에도 접수에도 쓰이지 않는 사진을 지운다. ids 를 주지 않으면 하루 넘게 남은 것만 지운다 */
export async function cleanPhotos(ids?: string[]) {
  const rows = await query<{ id: string; path: string }>(
    `select id, path from photos where listing_id is null and submission_id is null and ${ids ? 'id = any($1::text[])' : `created_at < now() - interval '1 day'`}`, ids ? [ids] : []);
  if (!rows.length) return;
  try {
    if (cloud()) await del(rows.map((r) => r.path));
    else await Promise.all(rows.map((r) => rm(local(r.path), { force: true })));
    await query('delete from photos where id = any($1::text[])', [rows.map((r) => r.id)]);
  } catch (e) { console.error('사진 정리 실패(다음에 다시 시도)', e); }
}
export async function attachPhotos(run: Runner, listing: number, photos: { id: string; is_public: boolean }[]) {
  const before = await run<{ id: string }>('select id from photos where listing_id = $1', [listing]);
  await run('update photos set listing_id = null where listing_id = $1', [listing]);
  for (const [i, p] of photos.entries()) await run('update photos set listing_id = $1, is_public = $2, sort = $3 where id = $4 and listing_id is null', [listing, p.is_public, i, p.id]);
  return before.map((b) => b.id);
}
