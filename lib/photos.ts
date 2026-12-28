import 'server-only';
import { randomBytes } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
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
/** 사진 파일 자체의 문제. 안내를 그대로 보여 줘도 된다 */
export class PhotoError extends Error {}
/** 긴 쪽 1800px 의 JPG 로 다시 만든다. 촬영 위치(GPS), 촬영 기기 같은 숨은 정보는 새 파일에 옮겨지지 않는다 */
async function clean(buf: Buffer, map: boolean) {
  try {
    return await sharp(buf, { limitInputPixels: 100_000_000 }).autoOrient().resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#fff' }).jpeg(map ? { quality: 92, chromaSubsampling: '4:4:4' } : { quality: 82 }).toBuffer() // 지도는 작은 글자가 번지지 않게;
  } catch (e) { console.error('사진 변환 실패', (e as Error).message); throw new PhotoError('열 수 없는 사진입니다. 다른 사진으로 올려 주세요.'); }
}
export async function savePhoto(input: Buffer, link: { submission_id?: number; sort?: number; map?: boolean } = {}) {
  if (!photoType(input)) throw new PhotoError('사진 파일(JPG, PNG, WEBP)만 올릴 수 있습니다.');
  needStore();
  const buf = await clean(input, !!link.map); const type = 'image/jpeg';
  const id = randomBytes(16).toString('hex');
  const p = `photos/${id}.jpg`;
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
/** 매물, 접수, 첫 화면, 협력업체, 이전 판 어디에도 쓰이지 않는 사진을 지운다. ids 를 주지 않으면 하루 넘게 남은 것만 지운다 */
export async function cleanPhotos(ids?: string[]) {
  const rows = await query<{ id: string; path: string }>(
    `select id, path from photos where listing_id is null and submission_id is null
      and not exists (select 1 from versions v where v.photos @> array[photos.id]) and not exists (select 1 from settings s where s.key = 'page' and s.value->>'hero_photo' = photos.id)
      and not exists (select 1 from partners t where t.photo = photos.id) and ${ids ? 'id = any($1::text[])' : `created_at < now() - interval '1 day'`}`, ids ? [ids] : []);
  if (!rows.length) return;
  try {
    if (cloud()) await del(rows.map((r) => r.path));
    else await Promise.all(rows.map((r) => rm(local(r.path), { force: true })));
    await query('delete from photos where id = any($1::text[])', [rows.map((r) => r.id)]);
  } catch (e) { console.error('사진 정리 실패(다음에 다시 시도)', e); }
}
export async function attachPhotos(run: Runner, listing: number, photos: { id: string; is_public: boolean; is_map?: boolean }[]) {
  const before = await run<{ id: string }>('select id from photos where listing_id = $1', [listing]);
  await run('update photos set listing_id = null where listing_id = $1', [listing]);
  for (const [i, p] of photos.entries()) await run('update photos set listing_id = $1, is_public = $2, sort = $3, is_map = $5 where id = $4 and listing_id is null', [listing, p.is_public, i, p.id, !!p.is_map]);
  return before.map((b) => b.id);
}
