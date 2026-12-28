import Link from 'next/link';
import type { PageText } from '@/lib/page-text';
import { Lines } from './lines';

/** 첫 화면 메인 사진. 관리자 화면에서 올린 사진이 없으면 public/main-photo.webp 를 쓴다 */
export function Hero({ t }: { t: PageText }) {
  return <section className="hero"><div className="wrap"><h1><Lines text={t.hero_title} /></h1><p><Lines text={t.hero_text} /></p>
    <div><a className="btn" href="#find">{t.hero_find}</a><Link className="btn line" href="/register">{t.hero_sell}</Link></div></div>
    <div className="pic"><img src={t.hero_photo ? `/photo/${t.hero_photo}` : '/main-photo.webp'} width="1448" height="1086" alt={t.hero_alt} fetchPriority="high" /></div></section>;
}
