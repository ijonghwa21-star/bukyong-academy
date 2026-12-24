import type { Metadata } from 'next';
import Link from 'next/link';
import { listNotices } from '@/lib/data';
import { date } from '@/lib/format';
export const metadata: Metadata = { title: '공지사항' };
export default async function Notices() {
  const rows = await listNotices();
  return <section className="wrap narrow"><h1>공지사항</h1>{rows.length ? <ul className="notices">{rows.map((n) => <li key={n.id}><Link href={`/notices/${n.id}`}>{n.pinned && <b>중요</b>}{n.title}</Link><time>{date(n.created_at)}</time></li>)}</ul> : <p className="none">올라온 공지가 없습니다.</p>}</section>;
}
