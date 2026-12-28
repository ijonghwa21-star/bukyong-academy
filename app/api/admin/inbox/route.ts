import { isAdmin } from '@/lib/auth';
import { csv, phone } from '@/lib/csv';
import { inbox } from '@/lib/data';
import { isoDay, stamp } from '@/lib/format';
import type { Inquiry } from '@/lib/types';
export const dynamic = 'force-dynamic';
const COLS: [string, (q: Inquiry) => unknown][] = [['문의 종류', (q) => q.kind], ['받은 때', (q) => stamp(q.created_at)], ['상태', (q) => q.status], ['이름', (q) => q.name], ['연락처', (q) => phone(q.phone)], ['비밀매물', (q) => q.secret ? '예' : ''], ['학원명', (q) => q.academy_name],
  ['거래·구분', (q) => q.deal], ['종류', (q) => q.category], ['과목', (q) => q.subject], ['지역', (q) => q.region], ['상세 주소', (q) => q.detail_address], ['면적', (q) => q.area], ['해당 층', (q) => q.floor], ['총 층수', (q) => q.total_floors], ['보증금', (q) => q.deposit], ['월세', (q) => q.rent], ['권리금', (q) => q.premium],
  ['가용 자금', (q) => q.budget], ['현원', (q) => q.students], ['월매출', (q) => q.revenue], ['월순익', (q) => q.profit], ['손님이 적은 내용', (q) => q.content], ['메모', (q) => q.memo], ['사진 수', (q) => q.photos || '']];
/** 받은함 전체를 엑셀에서 열 수 있는 CSV 로 내려준다. 로그인한 관리자만 받을 수 있다 */
export async function GET() {
  const base = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!(await isAdmin())) return new Response('로그인이 필요합니다.', { status: 401, headers: { ...base, 'Content-Type': 'text/plain; charset=utf-8' } });
  const body = csv([COLS.map((c) => c[0]), ...(await inbox()).map((q) => COLS.map((c) => c[1](q)))]);
  return new Response(body, { headers: { ...base, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="inbox-${isoDay(new Date())}.csv"; filename*=UTF-8''${encodeURIComponent(`받은함-${isoDay(new Date())}.csv`)}` } });
}
