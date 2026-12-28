import type { Metadata } from 'next';
import Link from 'next/link';
import { LinkSelect } from '@/components/auto-select';
import { Hero } from '@/components/hero';
import { Lines } from '@/components/lines';
import { RegionList } from '@/components/region-list';
import { PartnerBanner } from '@/components/partner-banner';
import { ListingCards, ListingTable } from '@/components/listing-list';
import { featuredListings, getPage, getSettings, listNotices, listPartners, searchListings, type Filter } from '@/lib/data';
import { REGIONS } from '@/lib/form';
import { date, shortSido, telHref } from '@/lib/format';
import { CATEGORIES } from '@/lib/options';

const KEYS = ['sido', 'sigungu', 'dong', 'cat', 'sub', 'q', 'sort', 'view'] as const;
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
async function filter({ searchParams }: Props): Promise<Filter> {
  const s = await searchParams; const f: Filter = {};
  for (const k of [...KEYS, 'page'] as const) if (typeof s[k] === 'string') f[k] = s[k].slice(0, 100);
  if (!f.sido || !Object.hasOwn(REGIONS, f.sido)) { delete f.sido; delete f.sigungu; delete f.dong; }
  else if (!f.sigungu || !Object.hasOwn(REGIONS[f.sido], f.sigungu)) { delete f.sigungu; delete f.dong; }
  else if (f.dong && !REGIONS[f.sido][f.sigungu].includes(f.dong)) delete f.dong;
  return f;
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const f = await filter(props); const where = f.dong || f.sigungu || f.sido;
  if (!where && !f.cat) return { alternates: { canonical: '/' } };
  const p = new URLSearchParams(); for (const k of ['sido', 'sigungu', 'dong', 'cat'] as const) if (f[k]) p.set(k, f[k]);
  const s = await getSettings();
  return { title: { absolute: `${[f.sigungu && f.dong ? f.sigungu : '', where, f.cat].filter(Boolean).join(' ')} 매물 | ${s.site_name}` }, alternates: { canonical: `/?${p}` } };
}
export default async function Home(props: Props) {
  const f = await filter(props);
  const plain = !Object.keys(f).some((k) => k !== 'view' && k !== 'sort');
  const [{ total, rows, counts, page, pages }, s, notices, featured, t, partners] = await Promise.all([searchListings(f), getSettings(), listNotices(6), plain ? featuredListings() : [], getPage(), listPartners()]);
  const to = (o: Partial<Filter>) => { const p = new URLSearchParams(); const m: Filter = { ...f, page: undefined, ...o }; for (const k of [...KEYS, 'page'] as const) if (m[k]) p.set(k, m[k]); return p.size ? `/?${p}` : '/'; };
  const count = (sido?: string, sigungu?: string, dong?: string) => counts.reduce((n, c) => n + ((!sido || c.sido === sido) && (!sigungu || c.sigungu === sigungu) && (!dong || c.dong === dong) ? c.n : 0), 0);
  const cell = (name: string, href: string, on: boolean, n: number) => <li key={href}><Link href={href} scroll={false} prefetch={false} className={n ? 'has' : ''} aria-current={on ? 'true' : undefined}><span>{name}</span><i>{n || ''}</i></Link></li>;
  const tel = s.mobile || s.phone; const from = Math.max(1, Math.min(page - 4, pages - 8));

  return <>
    <nav className="cats" aria-label="매물 종류"><div className="wrap">{['', ...CATEGORIES].map((c) => <Link key={c} href={to({ cat: c })} scroll={false} prefetch={false} aria-current={(f.cat ?? '') === c ? 'true' : undefined}>{c || '전체 매물'}</Link>)}</div></nav>
    <Hero t={t} />
    <div className="wrap home">
      <aside className="side-left">
        <section className="box"><h2>공지사항 <Link href="/notices">더보기</Link></h2>{notices.length ? <ul>{notices.map((n) => <li key={n.id}><Link href={`/notices/${n.id}`}>{n.pinned && <b>중요</b>}{n.title}</Link></li>)}</ul> : <p>올라온 공지가 없습니다.</p>}</section>
        <Link className="tile" href="/register"><b>{t.sale_title}</b><Lines text={t.sale_text} /></Link>
        <Link className="tile alt" href="/wanted"><b>{t.want_title}</b><Lines text={t.want_text} /></Link>
        {partners.length > 0 && <section className="partners" aria-labelledby="partners"><h2 id="partners">협력업체</h2><ul>{partners.map((p) => <li key={p.id}><PartnerBanner p={p} /></li>)}</ul></section>}
        {tel && <section className="box ask"><h2>상담 문의</h2><a href={telHref(tel)}>{tel}</a>{s.phone && s.phone !== tel && <p>사무실 {s.phone}</p>}{s.hours && <p>{s.hours}</p>}</section>}
      </aside>
      <div className="maincol">
        <section aria-labelledby="find"><div className="fh"><h2 id="find">{t.find_title}</h2>
          <form className="search" action="/" role="search">{f.cat && <input type="hidden" name="cat" value={f.cat} />}{f.view && <input type="hidden" name="view" value={f.view} />}<input name="q" type="search" key={f.q} defaultValue={f.q} aria-label="매물번호나 동 이름으로 찾기" placeholder="매물번호, 동 이름" /><button>찾기</button></form></div>
          <div className="cols">
            <div className="col"><h2>시·도</h2><RegionList at={f.sido}>{cell('전체', to({ sido: '', sigungu: '', dong: '' }), !f.sido, count())}{Object.keys(REGIONS).map((x) => cell(shortSido(x), to({ sido: x, sigungu: '', dong: '' }), f.sido === x, count(x)))}</RegionList></div>
            <div className="col"><h2>시·군·구</h2><RegionList key={f.sido} at={f.sigungu}>{f.sido ? <>{cell('전체', to({ sigungu: '', dong: '' }), !f.sigungu, count(f.sido))}{Object.keys(REGIONS[f.sido]).map((x) => cell(x, to({ sigungu: x, dong: '' }), f.sigungu === x, count(f.sido, x)))}</> : <li className="hintcell">시·도를 먼저 골라 주세요</li>}</RegionList></div>
            <div className="col dongs"><h2>읍·면·동</h2><RegionList key={f.sigungu} at={f.dong}>{f.sido && f.sigungu ? <>{cell('전체', to({ dong: '' }), !f.dong, count(f.sido, f.sigungu))}{REGIONS[f.sido][f.sigungu].map((x) => cell(x, to({ dong: x }), f.dong === x, count(f.sido, f.sigungu, x)))}</> : <li className="hintcell">시·군·구를 먼저 골라 주세요</li>}</RegionList></div>
          </div>
          <div className="subs"><span>과목</span>{['', ...s.subjects].map((x) => <Link key={x} href={to({ sub: x })} scroll={false} prefetch={false} aria-current={(f.sub ?? '') === x ? 'true' : undefined}>{x || '전체'}</Link>)}</div>
        </section>
        <section><div className="rh"><h2>{f.dong || f.sigungu || f.sido || '전체'} {f.cat || '매물'}{f.q ? ` "${f.q}"` : ''} <em>{total}</em>건</h2>
          <div className="rtools">{!plain && <Link className="reset" href="/">조건 지우기</Link>}
            <span className="view"><Link href={to({ view: '' })} scroll={false} aria-current={f.view !== 'photo' ? 'true' : undefined}>목록</Link><Link href={to({ view: 'photo' })} scroll={false} aria-current={f.view === 'photo' ? 'true' : undefined}>사진</Link></span>
            <LinkSelect label="정렬" value={to({ sort: f.sort })} options={[[to({ sort: '' }), '최근 등록순'], [to({ sort: 'rent' }), '월세 낮은순'], [to({ sort: 'deposit' }), '보증금 낮은순'], [to({ sort: 'area' }), '면적 넓은순']]} /></div></div>
          {rows.length ? f.view === 'photo' ? <ListingCards rows={rows} /> : <ListingTable rows={rows} />
            : <div className="none"><p>{plain ? '매물을 준비하고 있습니다.' : '지금은 이 조건에 맞는 매물이 없습니다.'}<br />찾으시는 조건을 남겨 주시면 연락드리겠습니다.</p><Link className="btn go" href="/wanted">매수 등록하기</Link></div>}
          {pages > 1 && <nav className="pages" aria-label="쪽 번호">{page > 1 && <Link href={to({ page: String(page - 1) })}>이전</Link>}{Array.from({ length: Math.min(9, pages) }, (_, i) => from + i).map((n) => <Link key={n} href={to({ page: String(n) })} aria-current={n === page ? 'page' : undefined}>{n}</Link>)}{page < pages && <Link href={to({ page: String(page + 1) })}>다음</Link>}</nav>}
        </section>
        {featured.length > 0 && <section><div className="rh"><h2>추천 매물</h2></div><ListingCards rows={featured} /></section>}
      </div></div></>;
}
