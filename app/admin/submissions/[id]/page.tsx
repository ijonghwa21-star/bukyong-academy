import Link from 'next/link';
import { notFound } from 'next/navigation';
import { deleteSubmission, saveSubmission } from '@/app/admin/actions';
import { ActionButton, ActionForm } from '@/components/action-form';
import { Area, Pick } from '@/components/fields';
import { adminSubmission, submissionPhotos } from '@/lib/data';
import { date, place, telHref } from '@/lib/format';
import { gate, idOf } from '@/lib/gate';
import { SUBMISSION_STATUSES } from '@/lib/options';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await gate(); const id = await idOf(params); const s = id ? await adminSubmission(id) : undefined; if (!s) notFound(); const photos = await submissionPhotos(id);
  const facts: [string, React.ReactNode][] = [['접수일', date(s.created_at)], ['연락처', <a key="t" href={telHref(s.phone)}>{s.phone}</a>], ['학원명', s.academy_name], ['종류', [s.category, s.subject].filter(Boolean).join(' · ')], ['거래 형태', s.deal], ['지역', place(s)], ['상세 주소', s.detail_address], ['면적', s.area], ['층', [s.floor, s.total_floors && `총 ${s.total_floors}`].filter(Boolean).join(' / ')], ['보증금', s.deposit], ['월세', s.rent], ['권리금', s.premium], ['현원', s.students], ['월매출', s.revenue], ['월순익', s.profit]];
  return <><div className="head"><h1>{s.name} 님이 접수한 매물</h1><Link className="btn go" href={`/admin/listings/new?from=${id}`}>이 내용으로 매물 올리기</Link></div>
    <section className={`sec ${s.secret ? 'secret' : ''}`}>{s.secret && <p><strong>비밀매물 신청입니다.</strong> 동의 없이 공개하지 마세요.</p>}<dl className="facts">{facts.filter((x) => x[1]).map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl><h2>매물 설명</h2><p className="prose">{s.description || '적은 내용이 없습니다.'}</p>
      {photos.length > 0 && <div className="shots">{photos.map((p, i) => <a key={p.id} href={`/photo/${p.id}`} target="_blank"><img src={`/photo/${p.id}`} alt={`접수 사진 ${i + 1}`} /></a>)}</div>}</section>
    <section className="sec"><h2>처리</h2><ActionForm action={saveSubmission.bind(null, id)} submit="저장하기" after={<ActionButton action={deleteSubmission.bind(null, id)} label="삭제하기" className="btn danger" ask="이 접수 내용과 사진을 삭제할까요? 되돌릴 수 없습니다. 이미 올린 매물은 남습니다." />}><Pick label="처리 상태" name="status" options={SUBMISSION_STATUSES} value={s.status} /><Area label="메모" name="admin_memo" rows={4} maxLength={5000} defaultValue={s.admin_memo} /></ActionForm></section></>;
}
