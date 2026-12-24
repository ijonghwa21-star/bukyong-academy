import type { Metadata } from 'next';
import Link from 'next/link';
import { logout } from '@/app/actions';
import { ActionButton } from '@/components/action-form';
import { AdminTabs } from '@/components/admin-tabs';
import { isAdmin } from '@/lib/auth';
import { badges, getSettings } from '@/lib/data';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: '관리자', robots: { index: false, follow: false } };
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await isAdmin())) return <div className="adm">{children}</div>;
  const [s, b] = await Promise.all([getSettings(), badges()]);
  return <div className="adm"><header className="bar"><div className="wrap"><strong>{s.site_name} 관리자</strong><Link href="/" target="_blank">홈페이지 보기</Link><ActionButton action={logout} label="로그아웃" className="out" /></div></header>
    <AdminTabs submissions={b.submissions} leads={b.leads} /><main className="wrap adm-main">{children}</main></div>;
}
