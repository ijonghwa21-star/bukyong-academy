import { changePassword, saveMapKey, saveSettings } from '@/app/admin/actions';
import { ActionForm } from '@/components/action-form';
import { AreaMap, SiteOrigin } from '@/components/area-map';
import { Area, Field } from '@/components/fields';
import { History } from '@/components/history';
import { getMapKey, getSettings } from '@/lib/data';
import { gate } from '@/lib/gate';
export default async function Page({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  await gate(); const { r } = await searchParams; const s = await getSettings(); const mapKey = await getMapKey();
  return <><div className="head"><h1>설정</h1></div><section className="sec"><h2>사무실 정보</h2><p>홈페이지 위쪽과 아래쪽에 표시됩니다. 매물 광고에는 사무소 이름, 주소, 연락처, 등록번호, 대표자 이름이 함께 나와야 합니다.</p>
    <ActionForm key={r} action={saveSettings} submit="저장하기"><div className="g"><Field label="홈페이지 이름" name="site_name" required defaultValue={s.site_name} /><Field label="소개 문구" name="tagline" defaultValue={s.tagline} /><Field label="중개사무소 이름" name="office_name" defaultValue={s.office_name} /><Field label="대표자" name="owner" defaultValue={s.owner} />
      <Field label="휴대폰" name="mobile" type="tel" defaultValue={s.mobile} /><Field label="사무실 전화" name="phone" type="tel" defaultValue={s.phone} /><Field label="중개사무소 등록번호" name="registration_no" defaultValue={s.registration_no} /><Field label="사업자등록번호" name="business_no" defaultValue={s.business_no} />
      <Field label="이메일" name="email" defaultValue={s.email} /><Field label="상담 시간" name="hours" defaultValue={s.hours} placeholder="예: 평일 10시~19시" /><Field wide label="주소" name="address" defaultValue={s.address} /><Field wide label="카카오톡 채널 주소" name="kakao_url" defaultValue={s.kakao_url} /></div>
      <Area label="과목" hint="한 줄에 하나씩" name="subjects" rows={9} defaultValue={s.subjects.join('\n')} /></ActionForm></section><History kind="site" restored={!!r} />
    <section className="sec" id="map"><h2>카카오 지도 키</h2><p>키를 넣으면 매물 화면에 동네 주변 지도(반경 2km)가 자동으로 나옵니다. 매물 위치는 표시하지 않습니다.</p>
      <ol className="steps"><li><a href="https://developers.kakao.com/console/app" target="_blank" rel="noopener">카카오 개발자 사이트</a>에 로그인해 앱을 만듭니다.</li><li>만든 앱의 <b>카카오맵 &gt; 사용 설정</b>을 ON으로 바꿉니다.</li><li><b>앱 &gt; 플랫폼 키 &gt; JavaScript 키</b>의 &quot;JavaScript SDK 도메인&quot;에 <SiteOrigin /> 주소를 등록합니다.</li><li>같은 화면의 JavaScript 키를 복사해 아래에 붙여 넣습니다.</li></ol>
      <ActionForm action={saveMapKey} submit="키 저장하기"><Field label="JavaScript 키" hint="REST API 키나 어드민 키가 아닙니다" name="map_key" defaultValue={mapKey} autoComplete="off" spellCheck={false} /></ActionForm>
      {mapKey && <div><h3>연결 확인</h3><AreaMap key={mapKey} test mapKey={mapKey} sido="부산광역시" sigungu="동래구" dong="수안동" /></div>}</section>
    <section className="sec"><h2>비밀번호 바꾸기</h2><ActionForm action={changePassword} submit="비밀번호 바꾸기"><div className="g three"><Field label="지금 비밀번호" name="current" type="password" required autoComplete="current-password" /><Field label="새 비밀번호" hint="8자 이상" name="password" type="password" required minLength={8} autoComplete="new-password" /><Field label="한 번 더" name="again" type="password" required autoComplete="new-password" /></div></ActionForm></section></>;
}
