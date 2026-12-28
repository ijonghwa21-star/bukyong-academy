import { notFound } from 'next/navigation';
import { deletePartner } from '@/app/admin/actions';
import { ActionButton } from '@/components/action-form';
import { History } from '@/components/history';
import { PartnerForm } from '@/components/partner-form';
import { adminPartner } from '@/lib/data';
import { gate, idOf } from '@/lib/gate';
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ r?: string }> }) {
  await gate(); const isNew = (await params).id === 'new'; const id = isNew ? 0 : await idOf(params); const p = id ? await adminPartner(id) : undefined; if (!isNew && !p) notFound(); const { r } = await searchParams;
  return <><div className="head"><h1>{p ? '협력업체 고치기' : '협력업체 추가'}</h1></div><section className="sec"><PartnerForm key={r} id={id || null} value={p} after={p && <ActionButton action={deletePartner.bind(null, id)} label="삭제하기" className="btn danger" ask="이 업체와 이전 판을 삭제할까요? 되돌릴 수 없습니다." />} /></section>{p && <History kind="partner" id={id} restored={!!r} />}</>;
}
