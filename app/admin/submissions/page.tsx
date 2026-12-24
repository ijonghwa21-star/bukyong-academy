import Link from 'next/link';
import { AdminTable } from '@/components/admin-table';
import { adminSubmissions } from '@/lib/data';
import { date, place } from '@/lib/format';
import { gate } from '@/lib/gate';
import { SUBMISSION_STATUSES } from '@/lib/options';
export default async function Page() {
  await gate(); const rows = await adminSubmissions();
  return <><div className="head"><h1>고객 접수</h1></div><p className="tip">손님이 "매물 등록"으로 보낸 내용입니다. 관리자만 볼 수 있고, 확인한 뒤 매물로 올려야 공개됩니다.</p>
    {rows.length ? <AdminTable head={['접수일', '고객', '매물', '가격', '상태']} tags={SUBMISSION_STATUSES} tagLabel="처리 상태" rows={rows.map((s) => ({ key: s.id, tag: s.status, text: [s.name, s.phone, s.academy_name, place(s), s.detail_address, s.category, s.subject, s.admin_memo].join(' '),
      cells: [date(s.created_at), <div key="n"><Link href={`/admin/submissions/${s.id}`}>{s.name}</Link><small>{s.phone}</small></div>, <div key="p">{s.secret && <b className="off">비밀매물 </b>}{place(s)}<small>{[s.academy_name, s.category, s.subject, `사진 ${s.photos}장`].filter(Boolean).join(' · ')}</small></div>, <div key="m">{[s.deposit, s.rent].filter(Boolean).join(' / ')}<small>{s.premium && `권리금 ${s.premium}`}</small></div>, <span key="s" className={s.status === '새 접수' ? 'off' : ''}>{s.status}</span>] }))} /> : <p className="none">아직 접수된 매물이 없습니다.</p>}</>;
}
