'use server';
import { checkPassword, requireAdmin, setPassword, startSession, tooMany } from '@/lib/auth';
import { insert, query, tx, update } from '@/lib/db';
import { attempt, Notice, reader } from '@/lib/form';
import { CATEGORIES, DEALS, DEFAULT_SETTINGS, MAX_PHOTOS, PHOTO_MODES, PREMIUM_MODES, PROGRESS, PURPOSES, STAGES, STATUSES, SUBMISSION_STATUSES, VATS } from '@/lib/options';
import { attachPhotos, cleanPhotos } from '@/lib/photos';
import type { Result } from '@/lib/types';

const admin = (fn: () => Promise<Result>) => attempt(async () => { await requireAdmin(); return fn(); });
const isId = (n: unknown): n is number => Number.isInteger(n) && (n as number) > 0;
const gone = () => new Notice('이미 삭제된 항목입니다.');

function photosOf(fd: FormData) {
  let v: unknown; try { v = JSON.parse(String(fd.get('photos') ?? '[]')); } catch { v = null; }
  if (!Array.isArray(v) || v.length > MAX_PHOTOS) throw new Notice(`사진은 ${MAX_PHOTOS}장까지 올릴 수 있습니다.`);
  return v.filter((p) => p && /^[a-f0-9]{32}$/.test(p.id)).map((p) => ({ id: String(p.id), is_public: p.is_public === true }));
}
export async function saveListing(id: number | null, from: number | null, fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd);
    const row: Record<string, unknown> = {
      title: f.text('title', '매물 제목', 100, true), category: f.pick('category', '종류', CATEGORIES), subject: f.text('subject', '과목', 30), status: f.pick('status', '공개 상태', STATUSES), progress: f.pick('progress', '진행 상태', PROGRESS),
      deal: f.pick('deal', '거래 형태', DEALS), ...f.region(), detail_address: f.text('detail_address', '상세 주소'), sale_price: f.num('sale_price', '매매가'), deposit: f.num('deposit', '보증금'), rent: f.num('rent', '월세', false),
      vat: f.pick('vat', '부가세', VATS), premium_mode: f.pick('premium_mode', '권리금', PREMIUM_MODES), premium: f.num('premium', '권리금'), area: f.num('area', '전용면적', false),
      profit_public: f.flag('profit_public'), featured: f.flag('featured'), photo_mode: f.pick('photo_mode', '사진 공개', PHOTO_MODES), description: f.text('description', '상세 설명', 10000), admin_memo: f.text('admin_memo', '메모', 5000),
    };
    for (const [k, l] of [['maintenance', '관리비'], ['students', '현원'], ['profit', '월순익'], ['floor', '해당 층'], ['total_floors', '총 층수'], ['building_use', '건축물 용도'], ['approved_on', '사용승인일'], ['move_in', '입주 가능일'], ['parking', '주차'], ['direction', '방향'], ['owner_name', '원장님 이름'], ['owner_phone', '연락처']]) row[k] = f.text(k, l, 100);
    if (row.premium_mode === '금액' && row.premium === null) throw new Notice('권리금 금액을 적거나 "상담"으로 바꿔 주세요.');
    const photos = photosOf(fd);
    if (id !== null && !isId(id)) throw gone();
    const before = await tx(async (run) => {
      let n = id;
      if (n) { if (!(await update(run, 'listings', n, row))) throw gone(); } else n = await insert(run, 'listings', row);
      const old = await attachPhotos(run, n, photos);
      if (!id && isId(from)) await run(`update submissions set status = '매물 등록', updated_at = now() where id = $1`, [from]);
      return old;
    });
    const kept = new Set(photos.map((p) => p.id));
    await cleanPhotos(before.filter((x) => !kept.has(x)));
    return { go: '/admin/listings' };
  });
}
/** 매물 여러 건의 공개 상태를 한 번에 바꾼다 */
export async function setListingStatus(ids: number[], status: string): Promise<Result> {
  return admin(async () => {
    if (!Array.isArray(ids) || !ids.length || ids.length > 2000 || !ids.every(isId)) throw new Notice('매물을 먼저 골라 주세요.');
    if (!(STATUSES as readonly string[]).includes(status)) throw new Notice('공개 상태를 골라 주세요.');
    const r = await query('update listings set status = $1, updated_at = now() where id = any($2::int[]) returning id', [status, ids]);
    return { done: `${r.length}건을 "${status}" 상태로 바꿨습니다.` };
  });
}
export async function deleteListing(id: number): Promise<Result> {
  return admin(async () => {
    const ids = (await query<{ id: string }>('select id from photos where listing_id = $1', [id])).map((p) => p.id);
    await query('delete from listings where id = $1', [id]); await cleanPhotos(ids);
    return { go: '/admin/listings' };
  });
}
export async function saveSubmission(id: number, fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd);
    if (!(await update(query, 'submissions', id, { status: f.pick('status', '처리 상태', SUBMISSION_STATUSES), admin_memo: f.text('admin_memo', '메모', 5000) }))) throw gone();
    return { go: '/admin/submissions' };
  });
}
export async function deleteSubmission(id: number): Promise<Result> {
  return admin(async () => {
    const ids = (await query<{ id: string }>('select id from photos where submission_id = $1', [id])).map((p) => p.id);
    await query('delete from submissions where id = $1', [id]); await cleanPhotos(ids);
    return { go: '/admin/submissions' };
  });
}
export async function saveLead(id: number | null, fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd); const next = f.text('next_contact', '다음 연락일', 10);
    if (next && !/^\d{4}-\d{2}-\d{2}$/.test(next)) throw new Notice('다음 연락일을 날짜로 골라 주세요.');
    const row = {
      name: f.text('name', '이름', 50, true), phone: f.text('phone', '연락처', 50), purpose: f.pick('purpose', '구분', PURPOSES), stage: f.pick('stage', '진행 상태', STAGES), category: f.text('category', '종류', 30), subject: f.text('subject', '과목', 30),
      wanted_region: f.text('wanted_region', '희망 지역'), budget: f.text('budget', '가용 자금'), wanted_area: f.text('wanted_area', '희망 면적', 100), next_contact: next, source: f.text('source', '알게 된 경로', 100), memo: f.text('memo', '상담 내용', 10000),
    };
    if (id) { if (!(await update(query, 'leads', id, row))) throw gone(); } else await insert(query, 'leads', row);
    return { go: '/admin/leads' };
  });
}
export async function deleteLead(id: number): Promise<Result> { return admin(async () => { await query('delete from leads where id = $1', [id]); return { go: '/admin/leads' }; }); }
export async function saveNotice(id: number | null, fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd); const row = { title: f.text('title', '제목', 150, true), body: f.text('body', '내용', 20000, true), pinned: f.flag('pinned') };
    if (id) { if (!(await update(query, 'notices', id, row))) throw gone(); } else await insert(query, 'notices', row);
    return { go: '/admin/notices' };
  });
}
export async function deleteNotice(id: number): Promise<Result> { return admin(async () => { await query('delete from notices where id = $1', [id]); return { go: '/admin/notices' }; }); }

export async function saveSettings(fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd); const out: Record<string, unknown> = {};
    for (const k of Object.keys(DEFAULT_SETTINGS)) if (k !== 'subjects') out[k] = f.text(k, '사무실 정보');
    if (!out.site_name) throw new Notice('홈페이지 이름을 적어 주세요.');
    if (out.kakao_url && !/^https?:\/\//.test(String(out.kakao_url))) throw new Notice('카카오톡 주소는 http 로 시작해야 합니다.');
    const subjects = [...new Set(f.text('subjects', '과목', 1000).split('\n').map((x) => x.trim().slice(0, 30)).filter(Boolean))];
    if (!subjects.length || subjects.length > 30) throw new Notice('과목은 1개부터 30개까지 적어 주세요.');
    await query(`insert into settings values ('site', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify({ ...out, subjects })]);
    return { done: '저장했습니다.' };
  });
}
export async function changePassword(fd: FormData): Promise<Result> {
  return admin(async () => {
    if (await tooMany('password', 10, 15)) throw new Notice('여러 번 시도하셨습니다. 15분 뒤에 다시 시도해 주세요.');
    if (!(await checkPassword(String(fd.get('current') ?? '')))) throw new Notice('지금 쓰는 비밀번호가 맞지 않습니다.');
    const pw = String(fd.get('password') ?? '');
    if (pw.length < 8 || pw.length > 200) throw new Notice('비밀번호는 8자 이상으로 정해 주세요.');
    if (pw !== fd.get('again')) throw new Notice('새 비밀번호 두 개가 서로 다릅니다.');
    await setPassword(pw); await startSession();
    return { done: '비밀번호를 바꿨습니다.' };
  });
}
