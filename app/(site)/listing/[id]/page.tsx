import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AreaMap } from '@/components/area-map';
import { Gallery } from '@/components/gallery';
import { Address } from '@/components/listing-list';
import { getMapKey, getPublicListing, getSettings } from '@/lib/data';
import { area, date, floors, headline, place, premium, students, telHref } from '@/lib/format';

type Props = { params: Promise<{ id: string }> };
const find = async ({ params }: Props) => { const { id } = await params; return /^\d{1,9}$/.test(id) ? getPublicListing(Number(id)) : null; };
export async function generateMetadata(props: Props): Promise<Metadata> {
  const r = await find(props); if (!r) return { title: '매물을 찾을 수 없습니다' };
  const l = r.listing; const description = [place(l), l.category, ...headline(l).map((x) => x.join(' ')), area(l.area)].filter(Boolean).join(' · ');
  return { title: l.title, description, alternates: { canonical: `/listing/${l.id}` }, openGraph: { title: l.title, description, images: r.photos[0] ? [`/photo/${r.photos[0]}`] : [] } };
}
export default async function ListingPage(props: Props) {
  const r = await find(props); if (!r) notFound();
  const l = r.listing; const s = await getSettings(); const tel = s.mobile || s.phone;
  const mapKey = r.map || l.map_hidden ? '' : await getMapKey(); const auto = !!mapKey && !!l.sigungu;
  const facts = [['권리금', premium(l)], ['월순익', l.profit || '상담 시 안내'], ['현원', students(l.students)], ['전용면적', area(l.area)], ['층수', floors(l)], ['거래 형태', l.deal], ['건축물 용도', l.building_use],
    ['사용승인일', l.approved_on], ['입주 가능일', l.move_in], ['주차', l.parking], ['방향', l.direction], ['관리비', l.maintenance], ['진행 상태', l.progress], ['매물번호', String(l.id)], ['등록일', date(l.created_at)]].filter((x) => x[1]);
  return <article className="wrap dt">
    <header><p className="kind">{[l.category, l.subject !== '기타' && l.subject].filter(Boolean).join(' · ')}</p><h1>{l.title}</h1><Address l={l} /></header>
    <div>{auto && <AreaMap mapKey={mapKey} sido={l.sido} sigungu={l.sigungu} dong={l.dong} />}<Gallery ids={r.photos} title={l.title} mode={l.photo_mode} map={r.map} source={l.map_source} />
      <section className="say"><h2>매물 설명</h2><p>{l.description || '자세한 내용은 전화나 카카오톡으로 문의해 주세요.'}</p></section></div>
    <aside><div className="price">{headline(l).map(([k, v]) => <p key={k}><small>{k}</small>{v}</p>)}</div>
      <dl className="facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      <div className="acts">{tel && <a className="btn go" href={telHref(tel)}>{tel} 전화하기</a>}{s.kakao_url && <a className="btn" href={s.kakao_url} target="_blank" rel="noopener">카카오톡으로 문의하기</a>}
        <a className="btn" href={`https://map.naver.com/p/search/${encodeURIComponent(place(l))}`} target="_blank" rel="noopener">네이버 지도에서 동네 보기</a>
        <Link className="btn" href={`/?${new URLSearchParams({ sido: l.sido, sigungu: l.sigungu, ...(l.dong && { dong: l.dong }) })}`}>{l.dong || l.sigungu} 매물 더 보기</Link></div>
      <p className="who">{[s.office_name, s.owner && `담당 ${s.owner}`].filter(Boolean).join(' · ')}</p></aside></article>;
}
