'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
export function AdminTabs({ submissions, leads }: { submissions: number; leads: number }) {
  const p = usePathname(); const tabs: [string, string, number][] = [['listings', '매물 관리', 0], ['submissions', '고객 접수', submissions], ['leads', '예비고객', leads], ['notices', '공지사항', 0], ['settings', '설정', 0]];
  return <nav className="tabs" aria-label="관리 메뉴"><div className="wrap">{tabs.map(([k, t, n]) => <Link key={k} href={`/admin/${k}`} aria-current={p.startsWith(`/admin/${k}`) ? 'page' : undefined}>{t}{n > 0 && <i>{n}</i>}</Link>)}</div></nav>;
}
