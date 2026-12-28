'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export function AdminTabs({ inbox }: { inbox: number }) {
  const p = usePathname(); const tabs: [string, string, number][] = [['listings', '매물 관리', 0], ['inbox', '받은함', inbox], ['leads', '예비고객', 0], ['notices', '공지사항', 0], ['partners', '협력업체', 0], ['pages', '화면 글·사진', 0], ['settings', '설정', 0]];
  return <nav className="tabs" aria-label="관리 메뉴"><div className="wrap">{tabs.map(([k, t, n]) => <Link key={k} href={`/admin/${k}`} aria-current={p.startsWith(`/admin/${k}`) || (k === 'inbox' && p.startsWith('/admin/submissions')) ? 'page' : undefined}>{t}{n > 0 && <i>{n}</i>}</Link>)}</div></nav>;
}
