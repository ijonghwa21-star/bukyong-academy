import Link from 'next/link';
import { savePrivacy } from '@/app/admin/actions';
import { ActionForm } from '@/components/action-form';
import { Area } from '@/components/fields';
import { History } from '@/components/history';
import { getPrivacy } from '@/lib/data';
import { gate } from '@/lib/gate';
export default async function Page({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  await gate(); const text = await getPrivacy(); const { r } = await searchParams;
  return <><div className="head"><h1>개인정보처리방침</h1><Link className="btn" href="/privacy" target="_blank">손님 화면 보기</Link></div>
    <section className="sec"><div className="warn"><strong>고치기 전에 읽어 주세요.</strong> 받는 항목(1번), 보유 기간(2번), 맡긴 업체와 국외 이전(5번), 쿠키(7번), 안전 조치(8번)는 홈페이지가 실제로 움직이는 방식과 같아야 합니다. 업체나 접수 항목이 바뀐 경우에만 고쳐 주세요. 내용을 바꾸면 맨 아래 시행일도 함께 바꾸고, 공지사항으로 먼저 알려야 합니다.</div>
      <p className="tip">줄 앞에 <b>##</b>를 쓰면 제목, <b>-</b>를 쓰면 목록이 되고, <b>**글**</b>은 굵게 나옵니다. {'{사무소} {대표} {전화} {이메일}'} 자리에는 &quot;설정&quot;에 적은 내용이 들어갑니다. 모두 비우고 저장하면 기본 글로 돌아갑니다.</p>
      <ActionForm key={r} action={savePrivacy} submit="저장하기" className="form keep"><Area label="처리방침 글" name="text" rows={24} maxLength={30000} defaultValue={text} /></ActionForm></section>
    <History kind="privacy" restored={!!r} /></>;
}
