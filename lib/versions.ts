import 'server-only';
import { query, tx, update, type Runner } from './db';
import { Notice } from './form';
import { attachPhotos, cleanPhotos } from './photos';
import type { Version, VersionKind } from './types';

/* 고치기 직전의 내용을 같은 트랜잭션에서 남긴다. 비밀번호는 settings 의 다른 줄(password)이라 여기에 들어오지 않는다 */
export const KEEP = 20;
type Data = Record<string, unknown>;
const LISTING = `to_jsonb(l) - 'updated_at' || jsonb_build_object('photos', coalesce((select jsonb_agg(jsonb_build_object('id', p.id, 'is_public', p.is_public, 'is_map', p.is_map) order by p.sort) from photos p where p.listing_id = l.id), '[]'::jsonb))`;
const photosIn = (d: Data) => [...(Array.isArray(d.photos) ? d.photos.map((p: { id: string }) => p.id) : []), ...[d.hero_photo, d.photo].filter((x): x is string => typeof x === 'string' && !!x)];
const TABLE: Partial<Record<VersionKind, string>> = { listing: 'listings', notice: 'notices', partner: 'partners' };

async function snap(run: Runner, kind: VersionKind, id: number): Promise<Data | null> {
  if (kind === 'listing') return (await run<{ d: Data }>(`select ${LISTING} d from listings l where l.id = $1`, [id]))[0]?.d ?? null;
  if (kind === 'notice') return (await run<{ d: Data }>(`select to_jsonb(n) - 'updated_at' d from notices n where n.id = $1`, [id]))[0]?.d ?? null;
  if (kind === 'partner') return (await run<{ d: Data }>(`select to_jsonb(p) - 'updated_at' - 'sort' d from partners p where p.id = $1`, [id]))[0]?.d ?? null; // 순서는 되돌리지 않는다
  return (await run<{ d: Data }>('select value d from settings where key = $1', [kind]))[0]?.d ?? {}; // 아직 저장한 적이 없으면 빈 값(기본 문구)
}
/** 오래된 판을 지우고, 거기에 쓰이던 사진 번호를 돌려준다 */
const prune = async (run: Runner, kind: VersionKind, ids: number[]) => (await run<{ photos: string[] }>(`delete from versions where id in (select id from (select id, row_number() over (partition by item_id order by id desc) n from versions where kind = $1 and item_id = any($2::int[])) x where n > ${KEEP}) returning photos`, [kind, ids])).flatMap((r) => r.photos);

/** fn 이 내용을 바꾸면 바꾸기 전 내용을 이전 판으로 남긴다. 달라진 것이 없으면 남기지 않는다 */
async function track<T>(run: Runner, kind: VersionKind, id: number, lost: string[], fn: () => Promise<T>): Promise<T> {
  await run('select pg_advisory_xact_lock(hashtext($1))', [`${kind}:${id}`]);
  if (kind === 'listing') await run('select id from listings where id = $1 for update', [id]);
  const before = await snap(run, kind, id); const out = await fn(); const after = await snap(run, kind, id);
  if (before && JSON.stringify(before) !== JSON.stringify(after)) {
    await run('insert into versions (kind, item_id, data, photos) values ($1, $2, $3::jsonb, $4::text[])', [kind, id, JSON.stringify(before), photosIn(before)]);
    lost.push(...(await prune(run, kind, [id])));
  }
  return out;
}
/** 고칠 때는 모두 이 함수를 거친다. 밀려난 옛 판에만 쓰이던 사진은 저장이 끝난 뒤 지운다 */
export async function edit<T>(kind: VersionKind, id: number, fn: (run: Runner) => Promise<T>): Promise<T> {
  const lost: string[] = []; const out = await tx((run) => track(run, kind, id, lost, () => fn(run)));
  if (lost.length) await cleanPhotos([...new Set(lost)]);
  return out;
}
/** 매물 여러 건의 공개 상태를 바꾸면서 각각 이전 판을 남긴다. 바뀐 건수를 돌려준다 */
export async function changeStatus(ids: number[], status: string) {
  const lost: string[] = [];
  const n = await tx(async (run) => {
    const hit = (await run<{ id: number }>('select id from listings where id = any($1::int[]) and status <> $2 order by id for update', [ids, status])).map((r) => r.id);
    if (!hit.length) return 0;
    await run(`insert into versions (kind, item_id, data, photos) select 'listing', l.id, ${LISTING}, array(select p.id from photos p where p.listing_id = l.id) from listings l where l.id = any($1::int[])`, [hit]);
    await run('update listings set status = $1, updated_at = now() where id = any($2::int[])', [status, hit]);
    lost.push(...(await prune(run, 'listing', hit)));
    return hit.length;
  });
  if (lost.length) await cleanPhotos([...new Set(lost)]);
  return n;
}
export const saveValue = (run: Runner, key: Exclude<VersionKind, 'listing' | 'notice' | 'partner'>, value: unknown) =>
  run(`insert into settings values ($1, $2::jsonb) on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(value)]);

export async function restore(kind: VersionKind, id: number, version: number) {
  await edit(kind, id, async (run) => {
    const v = (await run<{ data: Data }>('select data from versions where id = $1 and kind = $2 and item_id = $3', [version, kind, id]))[0];
    if (!v) throw new Notice('이 판은 오래되어 지워졌습니다. 화면을 새로고침해 주세요.');
    if (kind !== 'listing' && kind !== 'notice' && kind !== 'partner') { await saveValue(run, kind, v.data); return; }
    const { photos, id: _id, created_at: _at, ...row } = v.data;
    if (!(await update(run, TABLE[kind]!, id, row))) throw new Notice('이미 삭제된 항목입니다.');
    if (kind === 'listing') await attachPhotos(run, id, photos as { id: string; is_public: boolean; is_map?: boolean }[]);
  });
}
/** 이전 판을 모두 지우고, 거기에만 쓰이던 사진 번호를 돌려준다 */
export async function forget(run: Runner, kind: VersionKind, id: number) {
  return (await run<{ photos: string[] }>('delete from versions where kind = $1 and item_id = $2 returning photos', [kind, id])).flatMap((r) => r.photos);
}
export async function history(kind: VersionKind, id: number) {
  const [now, rows] = await Promise.all([snap(query, kind, id), query<Version>('select id, data, created_at from versions where kind = $1 and item_id = $2 order by id desc', [kind, id])]);
  return { now: now ?? {}, rows };
}
