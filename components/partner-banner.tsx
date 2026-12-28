import { telHref } from '@/lib/format';
import { PARTNER_COLORS } from '@/lib/options';
import type { Partner } from '@/lib/types';

export type Banner = Pick<Partner, 'name' | 'job' | 'phone' | 'place' | 'url' | 'style' | 'color' | 'photo' | 'alt' | 'ad'>;
/** 협력업체 배너 하나. 홈페이지 주소가 있으면 배너는 그 주소로, 전화는 아래 줄에서 따로 누른다. 주소가 없으면 배너 전체가 전화 걸기다 */
export function PartnerBanner({ p, still }: { p: Banner; still?: boolean }) {
  const color = PARTNER_COLORS[p.color] ?? PARTNER_COLORS['남색']; const picture = p.style === '그림';
  const inside = picture ? (p.photo ? <img src={`/photo/${p.photo}`} alt={p.alt} loading="lazy" /> : <span className="pt-text"><b>배너 그림을 올려 주세요</b></span>)
    : <span className="pt-text"><b>{p.name || '업체 이름'}</b>{p.job && <span>{p.job}</span>}{p.place && <small>{p.place}</small>}{p.phone && !p.url && <strong>{p.phone}</strong>}</span>;
  // 사진 위에 배경색을 짙게 덮어 어떤 사진이든 흰 글자가 읽히게 한다
  const style = picture && p.photo ? undefined : { background: !picture && p.photo ? `linear-gradient(${color}d9,${color}d9),url(/photo/${p.photo}) center/cover` : color };
  const main = still || (!p.url && !p.phone) ? <div className="pt-main">{inside}</div>
    : p.url ? <a className="pt-main" href={p.url} target="_blank" rel="noopener noreferrer sponsored">{inside}<span className="sr"> 홈페이지 (새 창)</span></a>
      : <a className="pt-main" href={telHref(p.phone)}>{inside}<span className="sr"> 전화 걸기</span></a>;
  return <div className="pt" style={style}>{main}{p.ad && <em>광고</em>}
    {p.url && p.phone && (still ? <span className="pt-tel">{p.phone}</span> : <a className="pt-tel" href={telHref(p.phone)}><span className="sr">{p.name} 전화 걸기 </span>{p.phone}</a>)}</div>;
}
