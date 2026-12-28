'use server';
import { checkPassword, guess, requireAdmin, setPassword, startSession } from '@/lib/auth';
import { insert, query, tx, update, type Runner } from '@/lib/db';
import { attempt, Notice, reader } from '@/lib/form';
import { CATEGORIES, DEALS, DEFAULT_SETTINGS, MAX_PARTNERS, MAX_PHOTOS, PARTNER_COLORS, PARTNER_STYLES, PHOTO_MODES, PREMIUM_MODES, PROGRESS, PURPOSES, STAGES, STATUSES, SUBMISSION_STATUSES, VATS } from '@/lib/options';
import { attachPhotos, cleanPhotos } from '@/lib/photos';
import { DEFAULT_PAGE, DEFAULT_PRIVACY, PAGE_FIELDS, type PageText } from '@/lib/page-text';
import { changeStatus, forget, restore, saveValue, edit } from '@/lib/versions';
import type { Result, VersionKind } from '@/lib/types';

const admin = (fn: () => Promise<Result>) => attempt(async () => { await requireAdmin(); return fn(); });
const isId = (n: unknown): n is number => Number.isInteger(n) && (n as number) > 0;
const gone = () => new Notice('이미 삭제된 항목입니다.');

function photosOf(fd: FormData) {
  let v: unknown; try { v = JSON.parse(String(fd.get('photos') ?? '[]')); } catch { v = null; }
  if (!Array.isArray(v) || v.filter((p) => !p?.is_map).length > MAX_PHOTOS) throw new Notice(`사진은 ${MAX_PHOTOS}장까지 올릴 수 있습니다.`);
  if (v.filter((p) => p?.is_map).length > 1) throw new Notice('지도 그림은 1장만 넣을 수 있습니다.');
  return v.filter((p) => p && /^[a-f0-9]{32}$/.test(p.id)).map((p) => ({ id: String(p.id), is_public: p.is_public === true, is_map: p.is_map === true }));
}
export async function saveListing(id: number | null, from: number | null, fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd);
    const row: Record<string, unknown> = {
      title: f.text('title', '매물 제목', 100, true), category: f.pick('category', '종류', CATEGORIES), subject: f.text('subject', '과목', 30), status: f.pick('status', '공개 상태', STATUSES), progress: f.pick('progress', '진행 상태', PROGRESS),
      deal: f.pick('deal', '거래 형태', DEALS), ...f.region(), detail_address: f.text('detail_address', '상세 주소'), sale_price: f.num('sale_price', '매매가'), deposit: f.num('deposit', '보증금'), rent: f.num('rent', '월세', false),
      vat: f.pick('vat', '부가세', VATS), premium_mode: f.pick('premium_mode', '권리금', PREMIUM_MODES), premium: f.num('premium', '권리금'), area: f.num('area', '전용면적', false),
      profit_public: f.flag('profit_public'), featured: f.flag('featured'), photo_mode: f.pick('photo_mode', '사진 공개', PHOTO_MODES), map_source: f.text('map_source', '지도 출처', 50), map_hidden: f.flag('map_hidden'), description: f.text('description', '상세 설명', 10000), admin_memo: f.text('admin_memo', '메모', 5000),
    };
    for (const [k, l] of [['maintenance', '관리비'], ['students', '현원'], ['profit', '월순익'], ['floor', '해당 층'], ['total_floors', '총 층수'], ['building_use', '건축물 용도'], ['approved_on', '사용승인일'], ['move_in', '입주 가능일'], ['parking', '주차'], ['direction', '방향'], ['owner_name', '원장님 이름'], ['owner_phone', '연락처']]) row[k] = f.text(k, l, 100);
    if (row.premium_mode === '금액' && row.premium === null) throw new Notice('권리금 금액을 적거나 "상담"으로 바꿔 주세요.');
    const photos = photosOf(fd);
    if (id !== null && !isId(id)) throw gone();
    const before = id ? await edit('listing', id, async (run) => { if (!(await update(run, 'listings', id, row))) throw gone(); return attachPhotos(run, id, photos); }) : await tx(async (run) => {
      if (isId(from)) row.secret = (await run<{ secret: boolean }>('select secret from submissions where id = $1', [from]))[0]?.secret ?? false;
      const old = await attachPhotos(run, await insert(run, 'listings', row), photos);
      if (isId(from)) await run(`update submissions set status = '매물 등록', updated_at = now() where id = $1`, [from]);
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
    const n = await changeStatus(ids, status);
    return { done: n ? `${n}건을 "${status}" 상태로 바꿨습니다.` : `고른 매물은 이미 "${status}" 상태입니다.` };
  });
}
export async function deleteListing(id: number): Promise<Result> {
  return admin(async () => {
    // 이전 판에는 원장님 이름과 연락처가 들어 있으므로 매물과 함께 지운다
    const ids = await tx(async (run) => {
      const now = (await run<{ id: string }>('select id from photos where listing_id = $1', [id])).map((p) => p.id);
      await run('delete from listings where id = $1', [id]);
      return [...now, ...(await forget(run, 'listing', id))];
    });
    await cleanPhotos([...new Set(ids)]);
    return { go: '/admin/listings' };
  });
}
export async function saveSubmission(id: number, fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd);
    if (!(await update(query, 'submissions', id, { status: f.pick('status', '처리 상태', SUBMISSION_STATUSES), admin_memo: f.text('admin_memo', '메모', 5000) }))) throw gone();
    return { go: '/admin/inbox' };
  });
}
export async function deleteSubmission(id: number): Promise<Result> {
  return admin(async () => {
    const ids = (await query<{ id: string }>('select id from photos where submission_id = $1', [id])).map((p) => p.id);
    await query('delete from submissions where id = $1', [id]); await cleanPhotos(ids);
    return { go: '/admin/inbox' };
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
    if (id) await edit('notice', id, async (run) => { if (!(await update(run, 'notices', id, row))) throw gone(); }); else await insert(query, 'notices', row);
    return { go: '/admin/notices' };
  });
}
export async function deleteNotice(id: number): Promise<Result> { return admin(async () => { await tx(async (run) => { await run('delete from notices where id = $1', [id]); await forget(run, 'notice', id); }); return { go: '/admin/notices' }; }); }

/** 배너를 누르면 열리는 주소. javascript: 같은 위험한 주소가 들어오지 않게 http 와 https 만 받는다 */
function webUrl(v: string) {
  if (!v) return '';
  let u: URL | null = null; try { u = new URL(v); } catch { /* 아래에서 안내한다 */ }
  if (!u || !/^https?:\/\//i.test(v) || !/^https?:$/.test(u.protocol) || !u.hostname.includes('.') || u.username || u.password) throw new Notice('홈페이지 주소는 http:// 나 https:// 로 시작하는 주소만 넣을 수 있습니다.');
  return u.href;
}
const lockPartners = (run: Runner) => run("select pg_advisory_xact_lock(hashtext('partners'))");
export async function savePartner(id: number | null, fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd);
    const row = { name: f.text('name', '업체 이름', 30, true), job: f.text('job', '전문 분야', 40), phone: f.text('phone', '전화번호', 20), place: f.text('place', '위치', 40), url: webUrl(f.text('url', '홈페이지 주소', 300)), style: f.pick('style', '배너 모양', PARTNER_STYLES), color: f.pick('color', '배경색', Object.keys(PARTNER_COLORS)), photo: f.text('photo', '그림', 32), alt: f.text('alt', '그림에 적힌 내용', 150), ad: f.flag('ad'), shown: f.flag('shown') };
    if (row.phone && (!/^[\d+() -]+$/.test(row.phone) || row.phone.replace(/\D/g, '').length < 8)) throw new Notice('전화번호는 051-000-0000 처럼 숫자와 줄표로 적어 주세요.');
    if (row.style === '그림' && !row.photo) throw new Notice('배너 그림을 올려 주세요.');
    if (row.style === '그림' && !row.alt) throw new Notice('그림에 적힌 내용 칸을 채워 주세요.');
    if (row.photo && (!/^[a-f0-9]{32}$/.test(row.photo) || !(await query('select 1 from photos where id = $1 and listing_id is null and submission_id is null', [row.photo])).length)) throw new Notice('그림을 찾을 수 없습니다. 그림을 다시 올려 주세요.');
    if (id !== null && !isId(id)) throw gone();
    if (id) await edit('partner', id, async (run) => { if (!(await update(run, 'partners', id, row))) throw gone(); });
    else await tx(async (run) => {
      await lockPartners(run); const [c] = await run<{ n: number; last: number }>('select count(*)::int n, coalesce(max(sort), 0)::int last from partners');
      if (c.n >= MAX_PARTNERS) throw new Notice(`협력업체는 ${MAX_PARTNERS}곳까지 넣을 수 있습니다.`);
      await insert(run, 'partners', { ...row, sort: c.last + 1 });
    });
    return { go: '/admin/partners' };
  });
}
export async function showPartner(id: number, shown: boolean): Promise<Result> {
  return admin(async () => { if (!isId(id)) throw gone(); await edit('partner', id, async (run) => { if (!(await update(run, 'partners', id, { shown: shown === true }))) throw gone(); }); return {}; });
}
export async function movePartner(id: number, by: number): Promise<Result> {
  return admin(async () => {
    await tx(async (run) => {
      await lockPartners(run); const ids = (await run<{ id: number }>('select id from partners order by sort, id')).map((r) => r.id);
      const at = ids.indexOf(id); const to = at + (by < 0 ? -1 : 1); if (at < 0) throw gone(); if (to < 0 || to >= ids.length) return;
      [ids[at], ids[to]] = [ids[to], ids[at]];
      for (const [i, x] of ids.entries()) await run('update partners set sort = $1 where id = $2', [i + 1, x]);
    });
    return {};
  });
}
export async function deletePartner(id: number): Promise<Result> {
  return admin(async () => {
    const ids = await tx(async (run) => { const now = (await run<{ photo: string }>('delete from partners where id = $1 returning photo', [id])).map((p) => p.photo).filter(Boolean); return [...now, ...(await forget(run, 'partner', id))]; });
    if (ids.length) await cleanPhotos([...new Set(ids)]);
    return { go: '/admin/partners' };
  });
}

export async function saveSettings(fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd); const out: Record<string, unknown> = {};
    for (const k of Object.keys(DEFAULT_SETTINGS)) if (k !== 'subjects') out[k] = f.text(k, '사무실 정보');
    if (!out.site_name) throw new Notice('홈페이지 이름을 적어 주세요.');
    if (out.kakao_url && !/^https?:\/\//.test(String(out.kakao_url))) throw new Notice('카카오톡 주소는 http 로 시작해야 합니다.');
    const subjects = [...new Set(f.text('subjects', '과목', 1000).split('\n').map((x) => x.trim().slice(0, 30)).filter(Boolean))];
    if (!subjects.length || subjects.length > 30) throw new Notice('과목은 1개부터 30개까지 적어 주세요.');
    await edit('site', 0, (run) => saveValue(run, 'site', { ...out, subjects }));
    return { done: '저장했습니다.' };
  });
}
/** 카카오 지도 키. 설정의 이전 판에는 남기지 않는다 */
export async function saveMapKey(fd: FormData): Promise<Result> {
  return admin(async () => {
    const key = reader(fd).text('map_key', '카카오 지도 키', 100);
    if (!key && !(await query(`select 1 from settings where key = 'map_key'`)).length) throw new Notice('칸이 비어 있습니다. 카카오 개발자 사이트에서 복사한 JavaScript 키를 붙여 넣은 뒤 저장해 주세요.');
    if (key && !/^[A-Za-z0-9]{20,64}$/.test(key)) throw new Notice('키는 영문과 숫자로만 되어 있습니다. 앞뒤 글자 없이 JavaScript 키만 복사해 넣어 주세요.');
    if (key) await query(`insert into settings values ('map_key', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(key)]);
    else await query(`delete from settings where key = 'map_key'`);
    return { done: key ? '저장했습니다. 아래 미리보기에 지도가 나오는지 확인해 주세요.' : '키를 지웠습니다. 자동 지도가 나오지 않습니다.' };
  });
}
/** 손님 화면의 글과 첫 화면 사진. 비워 두거나 기본 문구 그대로면 빈 값으로 두어 기본 문구를 쓴다 */
export async function savePage(fd: FormData): Promise<Result> {
  return admin(async () => {
    const f = reader(fd); const out: Partial<PageText> = {};
    for (const x of PAGE_FIELDS) { const v = f.text(x.name, x.label, x.max); out[x.name] = v === DEFAULT_PAGE[x.name] ? '' : v; }
    const photo = f.text('hero_photo', '메인 사진', 32);
    if (photo && (!/^[a-f0-9]{32}$/.test(photo) || !(await query('select 1 from photos where id = $1 and listing_id is null and submission_id is null', [photo])).length)) throw new Notice('메인 사진을 찾을 수 없습니다. 사진을 다시 올려 주세요.');
    out.hero_photo = photo;
    await edit('page', 0, (run) => saveValue(run, 'page', out));
    return { done: '저장했습니다. 홈페이지에 바로 보입니다.' };
  });
}
export async function savePrivacy(fd: FormData): Promise<Result> {
  return admin(async () => {
    const text = reader(fd).text('text', '개인정보처리방침', 30000);
    await edit('privacy', 0, (run) => saveValue(run, 'privacy', { text: text === DEFAULT_PRIVACY ? '' : text }));
    return { done: '저장했습니다. 홈페이지에 바로 보입니다.' };
  });
}
const HOME: Record<VersionKind, (id: number) => string> = { listing: (id) => `/admin/listings/${id}`, notice: (id) => `/admin/notices/${id}`, site: () => '/admin/settings', page: () => '/admin/pages', privacy: () => '/admin/pages/privacy', partner: (id) => `/admin/partners/${id}` };
const known = (kind: VersionKind, id: number) => { if (!Object.hasOwn(HOME, kind) || !Number.isInteger(id) || id < 0) throw gone(); };
export async function restoreVersion(kind: VersionKind, id: number, version: number): Promise<Result> {
  return admin(async () => {
    known(kind, id); if (!isId(version)) throw gone();
    await restore(kind, id, version);
    return { go: `${HOME[kind](id)}?r=${Date.now()}` }; // 주소가 달라져야 입력 칸이 되돌린 내용으로 새로 그려진다
  });
}
export async function clearVersions(kind: VersionKind, id: number): Promise<Result> {
  return admin(async () => { known(kind, id); await cleanPhotos([...new Set(await tx((run) => forget(run, kind, id)))]); return { done: '이전 판을 모두 지웠습니다.' }; });
}
export async function changePassword(fd: FormData): Promise<Result> {
  return admin(async () => {
    const pw = String(fd.get('password') ?? '');
    if (pw.length < 8 || pw.length > 200) throw new Notice('비밀번호는 8자 이상으로 정해 주세요.');
    if (pw !== fd.get('again')) throw new Notice('새 비밀번호 두 개가 서로 다릅니다.');
    await guess('지금 쓰는 비밀번호가', () => checkPassword(String(fd.get('current') ?? '')));
    await setPassword(pw); await startSession();
    return { done: '비밀번호를 바꿨습니다.' };
  });
}
