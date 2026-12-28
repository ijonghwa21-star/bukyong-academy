import type { Metadata } from 'next';
import Link from 'next/link';
import { Lines } from '@/components/lines';
import { getPage } from '@/lib/data';
export const metadata: Metadata = { title: '접수되었습니다', robots: { index: false } };
export default async function Thanks() { const t = await getPage(); return <section className="wrap message"><h1>접수되었습니다</h1><p><Lines text={t.thanks_text} /></p><Link className="btn go" href="/">매물 찾기로 가기</Link></section>; }
