import { changePassword, saveSettings } from '@/app/admin/actions';
import { ActionForm } from '@/components/action-form';
import { Area, Field } from '@/components/fields';
import { getSettings } from '@/lib/data';
import { gate } from '@/lib/gate';
export default async function Page() {
  await gate(); const s = await getSettings();
  return <><div className="head"><h1>설정</h1></div><section className="sec"><h2>사무실 정보</h2><p>홈페이지 위쪽과 아래쪽에 표시됩니다. 매물 광고에는 사무소 이름, 주소, 연락처, 등록번호, 대표자 이름이 함께 나와야 합니다.</p>
    <ActionForm action={saveSettings} submit="저장하기"><div className="g"><Field label="홈페이지 이름" name="site_name" required defaultValue={s.site_name} /><Field label="소개 문구" name="tagline" defaultValue={s.tagline} /><Field label="중개사무소 이름" name="office_name" defaultValue={s.office_name} /><Field label="대표자" name="owner" defaultValue={s.owner} />
      <Field label="휴대폰" name="mobile" type="tel" defaultValue={s.mobile} /><Field label="사무실 전화" name="phone" type="tel" defaultValue={s.phone} /><Field label="중개사무소 등록번호" name="registration_no" defaultValue={s.registration_no} /><Field label="사업자등록번호" name="business_no" defaultValue={s.business_no} />
      <Field label="이메일" name="email" defaultValue={s.email} /><Field label="상담 시간" name="hours" defaultValue={s.hours} placeholder="예: 평일 10시~19시" /><Field wide label="주소" name="address" defaultValue={s.address} /><Field wide label="카카오톡 채널 주소" name="kakao_url" defaultValue={s.kakao_url} /></div>
      <Area label="과목" hint="한 줄에 하나씩" name="subjects" rows={9} defaultValue={s.subjects.join('\n')} /></ActionForm></section>
    <section className="sec"><h2>비밀번호 바꾸기</h2><ActionForm action={changePassword} submit="비밀번호 바꾸기"><div className="g three"><Field label="지금 비밀번호" name="current" type="password" required autoComplete="current-password" /><Field label="새 비밀번호" hint="8자 이상" name="password" type="password" required minLength={8} autoComplete="new-password" /><Field label="한 번 더" name="again" type="password" required autoComplete="new-password" /></div></ActionForm></section></>;
}
