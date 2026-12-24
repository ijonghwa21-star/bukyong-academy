'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
const MENU = [['/', '매물 찾기'], ['/register', '매물 등록'], ['/wanted', '매수 등록'], ['/notices', '공지사항']];
export function SiteNav() {
  const p = usePathname();
  return <nav className="menu" aria-label="주 메뉴">{MENU.map(([h, t]) => <Link key={h} href={h} aria-current={(h === '/' ? p === '/' || p.startsWith('/listing') : p.startsWith(h)) ? 'page' : undefined}>{t}</Link>)}</nav>;
}
