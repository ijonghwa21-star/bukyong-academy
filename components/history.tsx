import { clearVersions, restoreVersion } from '@/app/admin/actions';
import { stamp } from '@/lib/format';
import { DEFAULT_PAGE, DEFAULT_PRIVACY, PAGE_FIELDS } from '@/lib/page-text';
import { DEFAULT_SETTINGS } from '@/lib/options';
import type { VersionKind } from '@/lib/types';
import { history } from '@/lib/versions';
import { ActionButton } from './action-form';

const LABEL: Record<string, string> = {
  status: '공개 상태', progress: '진행 상태', title: '제목', category: '종류', subject: '과목', deal: '거래 형태', sido: '시·도', sigungu: '시·군·구', dong: '읍·면·동', detail_address: '상세 주소', vat: '부가세', premium_mode: '권리금', premium: '권리금 금액',
  maintenance: '관리비', students: '현원', profit: '월순익', profit_public: '월순익 공개', floor: '해당 층', total_floors: '총 층수', building_use: '건축물 용도', approved_on: '사용승인일', move_in: '입주 가능일', parking: '주차', direction: '방향', description: '상세 설명',
  owner_name: '원장님 이름', owner_phone: '연락처', admin_memo: '메모', sale_price: '매매가', deposit: '보증금', rent: '월세', area: '전용면적', featured: '추천 매물', photo_mode: '사진 공개', photos: '사진', map_source: '지도 출처', map_hidden: '자동 지도 숨기기', body: '내용', pinned: '상단 고정',
  site_name: '홈페이지 이름', tagline: '소개 문구', office_name: '중개사무소 이름', owner: '대표자', address: '주소', phone: '사무실 전화', mobile: '휴대폰', registration_no: '중개사무소 등록번호', business_no: '사업자등록번호', email: '이메일', kakao_url: '카카오톡 채널 주소', hours: '상담 시간', subjects: '과목',
  text: '처리방침 글', hero_photo: '메인 사진', ...Object.fromEntries(PAGE_FIELDS.map((f) => [f.name, f.label])),
};
const PARTNER: Record<string, string> = { name: '업체 이름', job: '전문 분야', phone: '전화번호', place: '위치', url: '홈페이지 주소', style: '배너 모양', color: '배경색', photo: '그림', alt: '그림에 적힌 내용', ad: '광고 표시', shown: '홈페이지에 보이기' };
const MODE: Record<string, string> = { none: '비공개', some: '일부 공개', all: '전체 공개' };
const BASE: Partial<Record<VersionKind, Record<string, unknown>>> = { site: DEFAULT_SETTINGS, page: DEFAULT_PAGE, privacy: { text: DEFAULT_PRIVACY } };
function show(k: string, v: unknown): string {
  if (k === 'photos') { const a = (v ?? []) as { is_map?: boolean }[]; const m = a.filter((p) => p.is_map).length; return `${a.length - m}장${m ? ' + 지도' : ''}`; }
  if (k === 'photo_mode') return MODE[String(v)] ?? '';
  if (k === 'photo') return v ? '올린 그림' : '없음';
  if (k === 'hero_photo') return v ? '올린 사진' : '기본 사진';
  if (Array.isArray(v)) return v.join(', ');
  return typeof v === 'boolean' ? (v ? '예' : '아니오') : v === null || v === undefined || v === '' ? '비어 있음' : String(v);
}
/** 이전 판 목록. 판마다 그다음에 무엇을 고쳤는지 "예전 → 고친 뒤"로 보여 준다 */
export async function History({ kind, id = 0, restored }: { kind: VersionKind; id?: number; restored?: boolean }) {
  const { now, rows } = await history(kind, id); const label = kind === 'partner' ? PARTNER : LABEL;
  // 글과 설정에서 비워 둔 칸은 기본 문구로 읽는다
  const full = (d: Record<string, unknown>) => { const b = BASE[kind]; return b ? { ...b, ...Object.fromEntries(Object.entries(d).filter(([, v]) => kind === 'site' || v)) } : d; };
  // 지도 칸이 생기기 전에 남은 판에는 지도 정보가 없다. 빈 값으로 맞춰야 바뀌지 않은 것이 바뀐 것으로 보이지 않는다
  const norm = (d: Record<string, unknown>) => kind !== 'listing' ? full(d) : { ...d, map_source: d.map_source ?? '', map_hidden: d.map_hidden ?? false, photos: ((d.photos ?? []) as { id: string; is_public: boolean; is_map?: boolean }[]).map((p) => ({ id: p.id, is_public: p.is_public, is_map: !!p.is_map })) };
  return <section className="sec hist" id="history"><h2>이전 판</h2>
    {restored && <p className="ok-msg" role="status">되돌렸습니다. 되돌리기 전 내용도 아래에 남아 있습니다.</p>}
    {rows.length ? <><p className="tip">고치고 저장할 때마다 직전 내용이 남습니다. 최근 20개까지 보관합니다. 되돌리면 그 뒤에 고친 내용도 함께 되돌아갑니다.</p>
      <ol>{rows.map((v, i) => {
        const old: Record<string, unknown> = norm(v.data); const next: Record<string, unknown> = norm(i ? rows[i - 1].data : now);
        const diff = Object.keys({ ...old, ...next }).filter((k) => label[k] && JSON.stringify(old[k]) !== JSON.stringify(next[k])).map((k) => ({ k, a: show(k, old[k]), b: show(k, next[k]) }));
        return <li key={v.id}><div><b>{stamp(v.created_at)}에 고치기 전</b>
          {diff.map(({ k, a, b }) => a.length + b.length < 60 && !(a + b).includes('\n') ? <p key={k}><small>{label[k]}</small> {a === b ? '구성이 바뀜' : <>{a} → {b}</>}</p> : <details key={k}><summary>{label[k]} 바뀜 (그때 글 보기)</summary><p className="prose">{a}</p></details>)}</div>
          <ActionButton action={restoreVersion.bind(null, kind, id, v.id)} label={i ? '이 판으로 되돌리기' : '바로 전으로 되돌리기'} className={i ? 'btn' : 'btn go'} ask={`${stamp(v.created_at)}에 고치기 전 내용으로 되돌릴까요?${kind === 'listing' ? `\n되돌리면 공개 상태는 "${v.data.status}"이(가) 됩니다.` : ''}${kind === 'partner' ? `\n되돌리면 이 업체는 ${v.data.shown ? '홈페이지에 보입니다' : '숨겨집니다'}.` : ''}\n지금 내용도 이전 판에 남습니다. 저장하지 않은 내용은 사라집니다.`} /></li>;
      })}</ol>
      <div className="acts-row"><ActionButton action={clearVersions.bind(null, kind, id)} label="이전 판 모두 지우기" className="btn danger" ask="이전 판을 모두 지울까요? 지금 내용은 그대로 남지만 더는 되돌릴 수 없습니다." /></div></>
      : <p className="tip">아직 이전 판이 없습니다. 고치고 저장하면 직전 내용이 여기에 남습니다.</p>}</section>;
}
