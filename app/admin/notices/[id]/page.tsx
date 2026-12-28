import { notFound } from 'next/navigation';
import { deleteNotice, saveNotice } from '@/app/admin/actions';
import { ActionButton, ActionForm } from '@/components/action-form';
import { Area, Field } from '@/components/fields';
import { History } from '@/components/history';
import { getNotice } from '@/lib/data';
import { gate, idOf } from '@/lib/gate';
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string }> }) {
  await gate(); const isNew = (await params).id === 'new'; const id = isNew ? 0 : await idOf(params); const n = id ? await getNotice(id) : undefined; if (!isNew && !n) notFound(); const { r } = await searchParams;
  return <><div className="head"><h1>{n ? '공지 고치기' : '새 공지 쓰기'}</h1></div><section className="sec"><ActionForm key={r} className="form keep" action={saveNotice.bind(null, id || null)} submit="저장하기" after={n && <ActionButton action={deleteNotice.bind(null, id)} label="삭제하기" className="btn danger" ask="이 공지와 이전 판을 삭제할까요? 되돌릴 수 없습니다." />}>
    <Field label="제목" name="title" required maxLength={150} defaultValue={n?.title} /><Area label="내용" name="body" rows={14} required maxLength={20000} defaultValue={n?.body} /><label className="ck"><input type="checkbox" name="pinned" defaultChecked={n?.pinned} /> 중요 공지로 맨 위에 고정</label></ActionForm></section>{n && <History kind="notice" id={id} restored={!!r} />}</>;
}
