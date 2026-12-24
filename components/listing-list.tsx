import Link from 'next/link';
import { area, date, floors, headline, premium, pyeong, shortSido, students, won } from '@/lib/format';
import type { PublicListing } from '@/lib/types';

const regionHref = (l: PublicListing, depth: number) => `/?${new URLSearchParams([['sido', l.sido], ['sigungu', l.sigungu], ['dong', l.dong]].slice(0, depth))}`;
export function Address({ l, short }: { l: PublicListing; short?: boolean }) {
  return <span className="adr">{[short ? shortSido(l.sido) : l.sido, l.sigungu, l.dong].map((t, i) => !t || (i === 1 && t === '세종시') ? null
    : <Link key={i} href={regionHref(l, i + 1)} prefetch={false} title={`${t} 매물 모두 보기`}>{t}</Link>)}</span>;
}
const kind = (l: PublicListing) => [l.category, l.subject !== '기타' && l.subject].filter(Boolean).join(' · ');
const Progress = ({ v }: { v: string }) => <span className={`state ${v === '계약가능' ? 'ok' : ''}`}>{v}</span>;

export function ListingTable({ rows }: { rows: PublicListing[] }) {
  return <table className="list"><thead><tr><th>번호</th><th>매물</th><th>지역</th><th>면적</th><th>보증금</th><th>월세</th><th>현원</th><th>권리금</th><th>상태</th><th>등록일</th></tr></thead>
    <tbody>{rows.map((l) => <tr key={l.id}>
      <td className="no">{l.id}</td>
      <td className="ttl"><small>{kind(l)}</small><Link href={`/listing/${l.id}`} prefetch={false}>{l.title}</Link></td>
      <td><Address l={l} short /></td>
      <td data-l="면적">{l.area ? <>{pyeong(l.area)}평<small>{l.area}㎡</small></> : '-'}</td>
      {l.deal === '매매' ? <td colSpan={2} data-l="매매가"><b>{headline(l)[0][1]}</b></td> : <>
        <td data-l="보증금"><b>{l.deposit === null ? '상담' : won(l.deposit)}</b></td>
        <td data-l="월세"><b>{l.rent === null ? '상담' : won(l.rent)}</b>{l.rent !== null && l.vat && <small>부가세 {l.vat}</small>}</td></>}
      <td data-l="현원">{students(l.students) || '-'}</td><td data-l="권리금">{premium(l)}</td>
      <td className="st"><Progress v={l.progress} /></td><td className="dt-day">{date(l.created_at)}</td></tr>)}</tbody></table>;
}
export function ListingCards({ rows }: { rows: PublicListing[] }) {
  return <ul className="cards">{rows.map((l) => <li key={l.id}>
    <Link className="shot" href={`/listing/${l.id}`} prefetch={false} tabIndex={-1} aria-hidden="true">{l.cover ? <img src={`/photo/${l.cover}`} alt="" loading="lazy" /> : <span className="lock">사진은 상담 시<br />보여 드립니다</span>}</Link>
    <p className="kind">{kind(l)} <Progress v={l.progress} /></p>
    <h3><Link href={`/listing/${l.id}`} prefetch={false}>{l.title}</Link></h3>
    <p className="money">{headline(l).map(([k, v]) => <span key={k}><small>{k}</small> {v}</span>)}</p>
    <p className="spec">{[`권리금 ${premium(l)}`, l.students && `현원 ${students(l.students)}`, area(l.area), floors(l)].filter(Boolean).join(' · ')}</p>
    <Address l={l} /></li>)}</ul>;
}
