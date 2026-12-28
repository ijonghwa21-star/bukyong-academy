import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteNav } from '@/components/site-nav';
import { getSettings } from '@/lib/data';
import { telHref } from '@/lib/format';

export const dynamic = 'force-dynamic';
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { default: `${s.site_name} | ${s.tagline}`, template: `%s | ${s.site_name}` },
    description: `${s.site_name}. ${s.tagline}. 학원, 교습소, 음악·미술학원, 스터디카페 매물을 동네별로 찾아보세요.`,
    appleWebApp: { title: s.site_name }, // 아이폰 바탕화면에 추가할 때의 이름
    openGraph: { siteName: s.site_name, type: 'website', locale: 'ko_KR' },
  };
}
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings(); const tel = s.mobile || s.phone;
  const blue = s.site_name.startsWith('부경');
  return <>
    <a className="skip" href="#main">본문 바로가기</a>
    <header className="top"><div className="wrap">
      <Link className="logo" href="/">{blue ? <><b>부경</b>{s.site_name.slice(2)}</> : s.site_name}<small>{s.tagline}</small></Link>
      <SiteNav />
      <div className="contact">{s.kakao_url && <a className="kakao" href={s.kakao_url} target="_blank" rel="noopener">카카오톡 상담</a>}{tel && <a className="tel" href={telHref(tel)}>{tel}</a>}</div>
    </div></header>
    <main id="main">{children}</main>
    <footer><div className="wrap"><strong>{s.office_name}</strong>
      <p>{[s.owner && `대표 ${s.owner}`, s.registration_no && `중개사무소 등록번호 ${s.registration_no}`, s.business_no && `사업자등록번호 ${s.business_no}`].filter(Boolean).join(' · ')}</p>
      <p>{[s.address, s.phone && `전화 ${s.phone}`, s.mobile && `휴대폰 ${s.mobile}`, s.email && `이메일 ${s.email}`].filter(Boolean).join(' · ')}</p>
      <p><Link href="/privacy">개인정보처리방침</Link></p></div></footer>
    <div className="bottom">{s.kakao_url && <a className="kakao" href={s.kakao_url} target="_blank" rel="noopener">카카오톡 상담</a>}{tel && <a className="tel" href={telHref(tel)}>전화하기</a>}</div>
  </>;
}
