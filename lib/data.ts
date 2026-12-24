import 'server-only';
import { cache } from 'react';
import { query } from './db';
import { DEFAULT_SETTINGS, type Settings } from './options';
import type { Lead, Listing, Notice, Photo, PublicListing, Submission } from './types';

export const getSettings = cache(async (): Promise<Settings> => {
  const r = await query<{ value: Partial<Settings> }>(`select value from settings where key = 'site'`);
  return { ...DEFAULT_SETTINGS, ...r[0]?.value };
});

/* 손님에게 보내는 매물은 반드시 이 목록의 항목만 고른다. 상세 주소, 소유자, 메모는 여기에 넣지 않는다 */
const PUBLIC = `l.id, l.title, l.category, l.subject, l.progress, l.deal, l.sido, l.sigungu, l.dong, l.sale_price, l.deposit, l.rent, l.vat, l.premium_mode,
  case when l.premium_mode in ('금액', '절충') then l.premium end as premium, l.maintenance, l.students, case when l.profit_public then l.profit else '' end as profit, l.area, l.floor, l.total_floors,
  l.building_use, l.approved_on, l.move_in, l.parking, l.direction, l.description, l.photo_mode, l.featured, l.created_at, l.updated_at,
  (select p.id from photos p where p.listing_id = l.id and (l.photo_mode = 'all' or (l.photo_mode = 'some' and p.is_public)) order by p.sort limit 1) as cover`;

export type Filter = { sido?: string; sigungu?: string; dong?: string; cat?: string; sub?: string; q?: string; sort?: string; view?: string; page?: string };
export const PAGE = 30;
const SORT: Record<string, string> = { rent: 'l.rent asc nulls last, l.id desc', area: 'l.area desc nulls last, l.id desc', deposit: 'l.deposit asc nulls last, l.id desc' };

function where(f: Filter, region: boolean) {
  const w = [`l.status = '공개'`]; const p: unknown[] = [];
  const add = (sql: string, v: unknown) => { p.push(v); w.push(sql.replaceAll('?', `$${p.length}`)); };
  if (f.cat) add('l.category = ?', f.cat);
  if (f.sub) add('l.subject = ?', f.sub);
  if (region) for (const k of ['sido', 'sigungu', 'dong'] as const) if (f[k]) add(`l.${k} = ?`, f[k]);
  for (const word of (f.q ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 5)) {
    if (/^\d{1,9}$/.test(word)) add('l.id = ?::int', word);
    else add(`(l.title || ' ' || l.description || ' ' || l.sido || ' ' || l.sigungu || ' ' || l.dong || ' ' || l.category || ' ' || l.subject) ilike ?`, `%${word.replace(/[\\%_]/g, '\\$&')}%`);
  }
  return { sql: w.join(' and '), p };
}
export async function searchListings(f: Filter) {
  const a = where(f, true); const page = Math.max(1, Math.min(9999, Number.parseInt(f.page ?? '1', 10) || 1));
  const [total, rows, counts] = await Promise.all([
    query<{ n: number }>(`select count(*)::int n from listings l where ${a.sql}`, a.p),
    query<PublicListing>(`select ${PUBLIC} from listings l where ${a.sql} order by ${SORT[f.sort ?? ''] ?? 'l.created_at desc, l.id desc'} limit ${PAGE} offset ${(page - 1) * PAGE}`, a.p),
    (() => { const b = where(f, false); return query<{ sido: string; sigungu: string; dong: string; n: number }>(`select sido, sigungu, dong, count(*)::int n from listings l where ${b.sql} group by 1, 2, 3`, b.p); })(),
  ]);
  return { total: total[0].n, rows, counts, page, pages: Math.max(1, Math.ceil(total[0].n / PAGE)) };
}
export const featuredListings = () => query<PublicListing>(`select ${PUBLIC} from listings l where l.status = '공개' and l.featured order by l.updated_at desc limit 6`);
export const getPublicListing = cache(async (id: number) => {
  const r = await query<PublicListing>(`select ${PUBLIC} from listings l where l.id = $1 and l.status = '공개'`, [id]);
  if (!r[0]) return null;
  const photos = r[0].photo_mode === 'none' ? [] : await query<{ id: string }>(`select id from photos where listing_id = $1 and ($2 or is_public) order by sort`, [id, r[0].photo_mode === 'all']);
  return { listing: r[0], photos: photos.map((p) => p.id) };
});
export const publicListingIds = () => query<{ id: number; updated_at: Date }>(`select id, updated_at from listings where status = '공개' order by id desc limit 5000`);
export const listNotices = cache((limit = 200) => query<Notice>('select * from notices order by pinned desc, id desc limit $1', [limit]));
export const getNotice = async (id: number) => (await query<Notice>('select * from notices where id = $1', [id]))[0];

/* 아래는 관리자 화면에서만 부른다 */
export const adminListings = () => query<Listing & { cover: string | null; photos: number }>(`select l.*, (select id from photos where listing_id = l.id order by sort limit 1) cover, (select count(*)::int from photos where listing_id = l.id) photos from listings l order by id desc`);
export const adminListing = async (id: number) => (await query<Listing>('select * from listings where id = $1', [id]))[0];
export const listingPhotos = (id: number) => query<Photo>('select id, is_public from photos where listing_id = $1 order by sort', [id]);
export const adminSubmissions = () => query<Submission & { photos: number }>('select s.*, (select count(*)::int from photos where submission_id = s.id) photos from submissions s order by id desc');
export const adminSubmission = async (id: number) => (await query<Submission>('select * from submissions where id = $1', [id]))[0];
export const submissionPhotos = (id: number) => query<Photo & { listing_id: number | null }>('select id, is_public, listing_id from photos where submission_id = $1 order by created_at, sort', [id]);
export const adminLeads = () => query<Lead>('select * from leads order by id desc');
export const adminLead = async (id: number) => (await query<Lead>('select * from leads where id = $1', [id]))[0];
export const badges = async () => (await query<{ submissions: number; leads: number }>(`select (select count(*)::int from submissions where status = '새 접수') submissions, (select count(*)::int from leads where stage = '신규') leads`))[0];
