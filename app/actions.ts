'use server';
import { checkPassword, checkSetupCode, endSession, hasPassword, setPassword, setupNeedsCode, setupReady, startSession, tooMany } from '@/lib/auth';
import { insert, query } from '@/lib/db';
import { attempt, Notice, reader } from '@/lib/form';
import { CATEGORIES, DEALS, MAX_SUBMISSION_PHOTOS, PURPOSES } from '@/lib/options';
import { photoType, savePhoto } from '@/lib/photos';
import type { Result } from '@/lib/types';

async function guard(fd: FormData) {
  if (fd.get('agree') !== 'on') throw new Notice('개인정보 수집·이용에 동의해 주세요.');
  if (await tooMany('submit', 10, 60)) throw new Notice('짧은 시간에 너무 많이 접수되었습니다. 잠시 뒤 다시 시도하거나 전화로 문의해 주세요.');
}
export async function submitSale(fd: FormData): Promise<Result> {
  return attempt(async () => {
    if (fd.get('website')) return { go: '/thanks' };
    const f = reader(fd);
    const row: Record<string, unknown> = {
      name: f.text('name', '이름', 50, true), phone: f.text('phone', '연락처', 50, true), academy_name: f.text('academy_name', '학원명', 100), secret: f.flag('secret'),
      category: f.pick('category', '종류', CATEGORIES), subject: f.text('subject', '과목', 30), deal: f.pick('deal', '거래 형태', DEALS), ...f.region(),
      detail_address: f.text('detail_address', '상세 주소'), description: f.text('description', '매물 설명', 5000),
    };
    for (const [k, l] of [['area', '면적'], ['floor', '해당 층'], ['total_floors', '총 층수'], ['deposit', '보증금'], ['rent', '월세'], ['premium', '권리금'], ['students', '현원'], ['revenue', '월매출'], ['profit', '월순익']]) row[k] = f.text(k, l, 100);
    const files = fd.getAll('photos').filter((x): x is File => x instanceof File && x.size > 0);
    if (files.length > MAX_SUBMISSION_PHOTOS) throw new Notice(`사진은 ${MAX_SUBMISSION_PHOTOS}장까지 올릴 수 있습니다.`);
    const bufs = await Promise.all(files.map(async (x) => Buffer.from(await x.arrayBuffer())));
    if (bufs.some((b) => !photoType(b))) throw new Notice('사진 파일(JPG, PNG, WEBP)만 올릴 수 있습니다.');
    await guard(fd);
    const id = await insert(query, 'submissions', row);
    let failed = 0; // 사진 저장이 실패해도 접수 자체는 살린다
    for (const [i, b] of bufs.entries()) await savePhoto(b, { submission_id: id, sort: i }).catch((e) => { failed++; console.error('접수 사진 저장 실패', e); });
    if (failed) await query('update submissions set admin_memo = $1 where id = $2', [`손님이 보낸 사진 ${bufs.length}장 중 ${failed}장을 저장하지 못했습니다. 다시 받아 주세요.`, id]);
    return { go: '/thanks' };
  });
}
export async function submitWanted(fd: FormData): Promise<Result> {
  return attempt(async () => {
    if (fd.get('website')) return { go: '/thanks' };
    const f = reader(fd);
    const row = {
      source: '홈페이지', name: f.text('name', '이름', 50, true), phone: f.text('phone', '연락처', 50, true), purpose: f.pick('purpose', '구분', PURPOSES), category: f.pick('category', '종류', CATEGORIES),
      subject: f.text('subject', '과목', 30), wanted_region: f.text('wanted_region', '희망 지역', 200, true), budget: f.text('budget', '가용 자금'), wanted_area: f.text('wanted_area', '희망 면적', 100), message: f.text('message', '원하시는 조건', 3000),
    };
    await guard(fd);
    await insert(query, 'leads', row);
    return { go: '/thanks' };
  });
}
export async function login(fd: FormData): Promise<Result> {
  return attempt(async () => {
    if (await tooMany('login', 10, 15)) throw new Notice('여러 번 시도하셨습니다. 15분 뒤에 다시 시도해 주세요.');
    if (!(await checkPassword(String(fd.get('password') ?? '')))) throw new Notice('비밀번호가 맞지 않습니다.');
    await startSession();
    return { go: '/admin' };
  });
}
export async function setup(fd: FormData): Promise<Result> {
  return attempt(async () => {
    if (await tooMany('login', 10, 15)) throw new Notice('여러 번 시도하셨습니다. 15분 뒤에 다시 시도해 주세요.');
    if (!setupReady()) throw new Notice('버셀 환경 변수 ADMIN_SETUP_CODE 를 12자 이상으로 먼저 정해 주세요.');
    if (!setupNeedsCode() && (await hasPassword())) throw new Notice('이미 비밀번호가 정해져 있습니다.');
    if (!checkSetupCode(String(fd.get('code') ?? '').trim())) throw new Notice('설정 코드가 맞지 않습니다.');
    const pw = String(fd.get('password') ?? '');
    if (pw.length < 8 || pw.length > 200) throw new Notice('비밀번호는 8자 이상으로 정해 주세요.');
    if (pw !== fd.get('again')) throw new Notice('두 비밀번호가 서로 다릅니다.');
    await setPassword(pw);
    await startSession();
    return { go: '/admin' };
  });
}
export async function logout(): Promise<Result> { return attempt(async () => { await endSession(); return { go: '/admin' }; }); }
