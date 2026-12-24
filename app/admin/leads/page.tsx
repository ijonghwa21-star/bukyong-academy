import Link from 'next/link';
import { AdminTable } from '@/components/admin-table';
import { adminLeads } from '@/lib/data';
import { date, isoDay } from '@/lib/format';
import { gate } from '@/lib/gate';
import { STAGES } from '@/lib/options';
export default async function Page() {
  await gate(); const rows = await adminLeads(); const today = isoDay(new Date());
  return <><div className="head"><h1>예비고객</h1><Link className="btn go" href="/admin/leads/new">예비고객 추가</Link></div>
    {rows.length ? <AdminTable head={['고객', '찾는 조건', '가용 자금', '진행 상태', '다음 연락일', '등록일']} tags={STAGES} tagLabel="진행 상태" rows={rows.map((l) => { const due = l.next_contact && l.next_contact <= today && !['계약 완료', '보류'].includes(l.stage); return { key: l.id, tag: l.stage, text: [l.name, l.phone, l.wanted_region, l.category, l.subject, l.message, l.memo, l.source].join(' '),
      cells: [<div key="n"><Link href={`/admin/leads/${l.id}`}>{l.name}</Link><small>{l.phone}</small></div>, <div key="w">{l.wanted_region}<small>{[l.purpose, l.category, l.subject, l.wanted_area].filter(Boolean).join(' · ')}</small></div>, l.budget, <div key="s" className={l.stage === '신규' ? 'off' : ''}>{l.stage}<small>{l.source}</small></div>, due ? <b key="d" className="off">{l.next_contact}<br />연락할 때</b> : l.next_contact, date(l.created_at)] }; })} /> : <p className="none">아직 기록한 예비고객이 없습니다. 손님이 "매수 등록"을 하면 여기로 들어옵니다.</p>}</>;
}
