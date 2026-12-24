import Link from 'next/link';
import { redirect } from 'next/navigation';
import { login } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Field } from '@/components/fields';
import { hasPassword, isAdmin } from '@/lib/auth';
export default async function AdminHome() {
  if (await isAdmin()) redirect('/admin/listings');
  if (!(await hasPassword())) redirect('/admin/setup');
  return <main className="login"><h1>관리자 로그인</h1><ActionForm action={login} submit="로그인"><Field label="비밀번호" name="password" type="password" required autoComplete="current-password" /></ActionForm><p><Link href="/admin/setup">비밀번호를 잊으셨나요?</Link></p></main>;
}
