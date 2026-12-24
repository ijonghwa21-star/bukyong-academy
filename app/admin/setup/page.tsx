import { redirect } from 'next/navigation';
import { setup } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Field } from '@/components/fields';
import { hasPassword, setupNeedsCode } from '@/lib/auth';
export default async function Setup() {
  const code = setupNeedsCode();
  if (!code && (await hasPassword())) redirect('/admin');
  return <main className="login"><h1>관리자 비밀번호 정하기</h1><p>{code ? '버셀 환경 변수 ADMIN_SETUP_CODE 에 넣은 설정 코드와 새 비밀번호를 적어 주세요.' : '앞으로 이 비밀번호로 관리자 화면에 들어옵니다.'}</p>
    <ActionForm action={setup} submit="정하고 시작하기">{code && <Field label="설정 코드" name="code" type="password" required autoComplete="off" />}<Field label="새 비밀번호" hint="8자 이상" name="password" type="password" required minLength={8} autoComplete="new-password" /><Field label="한 번 더" name="again" type="password" required autoComplete="new-password" /></ActionForm></main>;
}
