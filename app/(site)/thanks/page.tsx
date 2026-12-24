import type { Metadata } from 'next';
import Link from 'next/link';
export const metadata: Metadata = { title: '접수되었습니다', robots: { index: false } };
export default function Thanks() { return <section className="wrap message"><h1>접수되었습니다</h1><p>확인한 뒤 적어 주신 연락처로 연락드리겠습니다.</p><Link className="btn go" href="/">매물 찾기로 가기</Link></section>; }
