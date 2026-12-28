import Link from 'next/link';
import { AdminTable } from '@/components/admin-table';
import { inbox } from '@/lib/data';
import { stamp } from '@/lib/format';
import { gate } from '@/lib/gate';
export default async function Page() {
  await gate(); const rows = await inbox();
  return <><div className="head"><h1>받은함</h1>{rows.length > 0 && <a className="btn go" href="/api/admin/inbox" download>엑셀(CSV)로 내려받기</a>}</div><p className="tip">손님이 홈페이지의 &quot;매물 등록&quot;과 &quot;매수 등록&quot;으로 보낸 문의입니다. 관리자만 볼 수 있습니다. 처리 상태를 바꾸면 &quot;새 문의&quot; 표시가 사라집니다.</p>
    {rows.length ? <AdminTable head={['받은 때', '보낸 분', '문의', '내용', '상태']} tags={['매물 등록', '매수 등록']} tagLabel="문의 종류" rows={rows.map((q, i) => ({ key: i, tag: q.kind, text: [q.name, q.phone, q.academy_name, q.region, q.detail_address, q.category, q.subject, q.content, q.memo, q.status].join(' '),
      cells: [stamp(q.created_at), <div key="n"><Link href={`/admin/${q.kind === '매물 등록' ? 'submissions' : 'leads'}/${q.id}`}>{q.name}</Link><small>{q.phone}</small></div>,
        <div key="k"><b>{q.kind}</b>{q.secret && <b className="off"> 비밀매물</b>}<small>{[q.academy_name, q.category, q.subject].filter(Boolean).join(' · ')}</small></div>,
        <div key="c">{q.region}<small>{[q.budget && `자금 ${q.budget}`, q.deposit && `보증금 ${q.deposit}`, q.rent && `월세 ${q.rent}`, q.premium && `권리금 ${q.premium}`, q.photos > 0 && `사진 ${q.photos}장`].filter(Boolean).join(' · ')}</small></div>,
        <span key="s" className={q.is_new ? 'off' : ''}>{q.is_new ? '새 문의' : q.status}</span>] }))} /> : <p className="none">아직 들어온 문의가 없습니다.</p>}</>;
}
