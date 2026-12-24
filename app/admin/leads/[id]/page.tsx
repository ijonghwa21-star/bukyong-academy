import { notFound } from 'next/navigation';
import { deleteLead, saveLead } from '@/app/admin/actions';
import { ActionButton, ActionForm } from '@/components/action-form';
import { Area, Field, Pick } from '@/components/fields';
import { adminLead, getSettings } from '@/lib/data';
import { gate, idOf } from '@/lib/gate';
import { CATEGORIES, PURPOSES, STAGES } from '@/lib/options';
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  await gate(); const isNew = (await params).id === 'new'; const id = isNew ? 0 : await idOf(params); const l = id ? await adminLead(id) : undefined; if (!isNew && !l) notFound(); const s = await getSettings();
  return <><div className="head"><h1>{l ? `${l.name} 님` : '예비고객 추가'}</h1></div><section className="sec">{l?.message && <><h2>손님이 남긴 내용</h2><p className="prose">{l.message}</p></>}
    <ActionForm action={saveLead.bind(null, id || null)} submit="저장하기" after={l && <ActionButton action={deleteLead.bind(null, id)} label="삭제하기" className="btn danger" ask="이 고객 기록을 삭제할까요? 되돌릴 수 없습니다." />}>
      <div className="g three"><Field label="이름" name="name" required defaultValue={l?.name} /><Field label="연락처" name="phone" type="tel" defaultValue={l?.phone} /><Field label="알게 된 경로" name="source" defaultValue={l?.source} placeholder="예: 블로그, 소개" />
        <Pick label="구분" name="purpose" options={PURPOSES} value={l?.purpose || PURPOSES[0]} /><Pick label="진행 상태" name="stage" options={STAGES} value={l?.stage || STAGES[0]} /><Field label="다음 연락일" name="next_contact" type="date" defaultValue={l?.next_contact} />
        <Pick label="종류" name="category" options={CATEGORIES} value={l?.category} empty="상관없음" /><Pick label="과목" name="subject" options={s.subjects} value={l?.subject} empty="상관없음" /><Field label="희망 면적" name="wanted_area" defaultValue={l?.wanted_area} placeholder="예: 30평 이상" /></div>
      <div className="g"><Field label="희망 지역" name="wanted_region" defaultValue={l?.wanted_region} placeholder="예: 해운대구 좌동, 중동" /><Field label="가용 자금" name="budget" defaultValue={l?.budget} placeholder="예: 7천만원" /></div>
      <Area label="상담 내용" name="memo" rows={10} maxLength={10000} defaultValue={l?.memo} placeholder="날짜와 함께 상담한 내용을 적어 두세요" /></ActionForm></section></>;
}
