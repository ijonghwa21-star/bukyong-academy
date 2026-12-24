import Link from 'next/link';
import { AdminTable } from '@/components/admin-table';
import { listNotices } from '@/lib/data';
import { date } from '@/lib/format';
import { gate } from '@/lib/gate';
export default async function Page() {
  await gate(); const rows = await listNotices(1000);
  return <><div className="head"><h1>공지사항</h1><Link className="btn go" href="/admin/notices/new">새 공지 쓰기</Link></div>{rows.length ? <AdminTable head={['제목', '상단 고정', '작성일', '수정일']} rows={rows.map((n) => ({ key: n.id, tag: '', text: `${n.title} ${n.body}`, cells: [<Link key="t" href={`/admin/notices/${n.id}`}>{n.title}</Link>, n.pinned ? '고정' : '', date(n.created_at), date(n.updated_at)] }))} /> : <p className="none">아직 쓴 공지가 없습니다.</p>}</>;
}
