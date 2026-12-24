import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getNotice } from '@/lib/data';
import { date } from '@/lib/format';
type Props = { params: Promise<{ id: string }> };
const find = async ({ params }: Props) => { const { id } = await params; return /^\d{1,9}$/.test(id) ? getNotice(Number(id)) : undefined; };
export const generateMetadata = async (p: Props): Promise<Metadata> => ({ title: (await find(p))?.title ?? '공지사항' });
export default async function NoticePage(p: Props) {
  const n = await find(p); if (!n) notFound();
  const edited = date(n.updated_at) !== date(n.created_at);
  return <article className="wrap narrow"><Link className="back" href="/notices">공지사항 목록</Link><h1>{n.title}</h1><p className="when">{date(n.created_at)}{edited && ` (${date(n.updated_at)} 수정)`}</p><p className="prose">{n.body}</p></article>;
}
