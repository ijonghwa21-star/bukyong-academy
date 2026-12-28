import Link from 'next/link';
import { savePage } from '@/app/admin/actions';
import { ActionForm } from '@/components/action-form';
import { Area, Field } from '@/components/fields';
import { HeroPhoto } from '@/components/hero-photo';
import { History } from '@/components/history';
import { getPage } from '@/lib/data';
import { gate } from '@/lib/gate';
import { PAGE_FIELDS } from '@/lib/page-text';
export default async function Page({ searchParams }: { searchParams: Promise<{ r?: string }> }) {
  await gate(); const t = await getPage(); const { r } = await searchParams;
  return <><div className="head"><h1>화면 글·사진</h1><Link className="btn" href="/admin/pages/privacy">개인정보처리방침 고치기</Link></div><p className="tip">손님이 보는 글과 첫 화면 사진입니다. 칸을 비우고 저장하면 기본 문구로 돌아갑니다. 전화번호와 주소는 &quot;설정&quot;에서 고칩니다.</p>
    <section className="sec"><ActionForm key={r} action={savePage} submit="저장하기" className="form keep"><HeroPhoto value={t.hero_photo} />
      {['첫 화면', '안내 상자', '접수 화면'].map((g) => <div key={g} className="g"><h2 className="w">{g}</h2>{PAGE_FIELDS.filter((f) => f.group === g).map((f) => f.rows
        ? <Area key={f.name} label={f.label} hint={f.hint} name={f.name} rows={f.rows} maxLength={f.max} defaultValue={t[f.name]} /> : <Field key={f.name} label={f.label} hint={f.hint} name={f.name} maxLength={f.max} defaultValue={t[f.name]} />)}</div>)}</ActionForm></section>
    <History kind="page" restored={!!r} /></>;
}
