import Link from 'next/link';
import { setListingStatus } from '@/app/admin/actions';
import { AdminTable } from '@/components/admin-table';
import { adminListings, getMapKey } from '@/lib/data';
import { date, headline, place, premium } from '@/lib/format';
import { gate } from '@/lib/gate';
import { STATUSES } from '@/lib/options';
const MODE: Record<string, string> = { none: '비공개', some: '일부', all: '전체' };
export default async function Page() {
  await gate(); const [rows, mapKey] = await Promise.all([adminListings(), getMapKey()]);
  const map = (l: (typeof rows)[number]) => l.has_map ? '지도 그림' : mapKey && !l.map_hidden ? '자동 지도' : '지도 없음';
  return <><div className="head"><h1>매물 관리</h1><Link className="btn go" href="/admin/listings/new">새 매물 올리기</Link></div>
    {rows.length ? <AdminTable flagLabel="지도 없는 매물만" bulk={setListingStatus} head={['번호', '사진', '매물', '가격', '상태', '등록일']} tags={STATUSES} tagLabel="공개 상태" rows={rows.map((l) => ({ key: l.id, tag: l.status, flag: map(l) === '지도 없음', text: [l.id, date(l.created_at), l.title, place(l), l.detail_address, l.category, l.subject, l.owner_name, l.owner_phone, l.admin_memo].join(' '),
      cells: [l.id, l.cover ? <img key="p" src={`/photo/${l.cover}`} alt="" loading="lazy" /> : '', <div key="t"><Link href={`/admin/listings/${l.id}`}>{l.title}</Link><small>{place(l)} · {[l.category, l.subject].filter(Boolean).join(' · ')}</small></div>, <div key="m">{headline(l).map((x) => x.join(' ')).join(' / ')}<small>권리금 {premium(l)}</small></div>, <div key="s" className={l.status === '공개' ? 'on' : 'off'}>{l.status}<small>{l.progress} · 사진 {l.photos}장 {MODE[l.photo_mode]} · {map(l)}</small></div>, date(l.created_at)] }))} />
      : <p className="none">아직 올린 매물이 없습니다. 새 매물을 올려 보세요.</p>}</>;
}
