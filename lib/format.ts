const n = (v: number) => v.toLocaleString('ko-KR');
/** 만원 단위 숫자를 "1억 2,500만원"으로 */
export function won(v: number | null | undefined) {
  if (v === null || v === undefined) return '';
  const e = Math.floor(v / 10000); const m = Math.round((v % 10000) * 10) / 10;
  return e ? (m ? `${n(e)}억 ${n(m)}만원` : `${n(e)}억원`) : `${n(m)}만원`;
}
type P = { deal: string; sale_price: number | null; deposit: number | null; rent: number | null; vat: string; premium_mode: string; premium: number | null };
export const premium = (l: Pick<P, 'premium_mode' | 'premium'>) => l.premium_mode === '금액' && l.premium !== null ? won(l.premium) : l.premium_mode === '절충' ? (l.premium === null ? '절충' : `${won(l.premium)} (절충 가능)`) : l.premium_mode === '없음' ? '없음' : '상담';
const vat = (v: string) => v ? ` (부가세 ${v})` : '';
export const headline = (l: P): [string, string][] => l.deal === '매매' ? [['매매가', l.sale_price === null ? '상담' : won(l.sale_price) + vat(l.vat)]]
  : [['보증금', l.deposit === null ? '상담' : won(l.deposit)], ['월세', l.rent === null ? '상담' : won(l.rent) + vat(l.vat)]];
export const pyeong = (a: number) => Math.round(a / 3.305785);
export const area = (a: number | null) => a ? `${n(a)}㎡ (약 ${n(pyeong(a))}평)` : '';
export const floors = (l: { floor: string; total_floors: string }) => [l.floor && `${/^\d+$/.test(l.floor) ? `${l.floor}층` : l.floor}`, l.total_floors && `총 ${/^\d+$/.test(l.total_floors) ? `${l.total_floors}층` : l.total_floors}`].filter(Boolean).join(' / ');
export const students = (s: string) => /^\d+$/.test(s) ? `${s}명` : s;
export const place = (l: { sido: string; sigungu: string; dong: string }) => [l.sido, l.sigungu === '세종시' ? '' : l.sigungu, l.dong].filter(Boolean).join(' ');
const SHORT: Record<string, string> = { 경상남도: '경남', 경상북도: '경북', 충청남도: '충남', 충청북도: '충북', 전남광주통합특별시: '전남광주' };
export const shortSido = (s: string) => SHORT[s] ?? s.slice(0, 2);
const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
export const isoDay = (d: Date | string) => day.format(new Date(d));
export const date = (d: Date | string) => isoDay(d).replaceAll('-', '.');
const clock = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit' });
export const stamp = (d: Date | string) => `${date(d)} ${clock.format(new Date(d))}`;
export const telHref = (t: string) => `tel:${t.replace(/[^\d+]/g, '')}`;
