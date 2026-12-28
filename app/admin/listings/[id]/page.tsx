import { notFound } from 'next/navigation';
import { deleteListing, saveListing } from '@/app/admin/actions';
import { History } from '@/components/history';
import { ListingForm } from '@/components/listing-form';
import { adminListing, adminSubmission, getMapKey, getSettings, listingPhotos, submissionPhotos } from '@/lib/data';
import { gate, idOf } from '@/lib/gate';
import type { Listing } from '@/lib/types';
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ from?: string; r?: string }> }) {
  await gate(); const s = await getSettings(); const auto = !!(await getMapKey());
  if ((await params).id !== 'new') {
    const id = await idOf(params); const l = id ? await adminListing(id) : undefined; if (!l) notFound();
    const { r } = await searchParams;
    return <><ListingForm auto={auto} key={`${id}-${r}`} title={`매물 ${id}번 고치기`} value={l} photos={await listingPhotos(id)} subjects={s.subjects} action={saveListing.bind(null, id, null)} remove={deleteListing.bind(null, id)} /><History kind="listing" id={id} restored={!!r} /></>;
  }
  const from = Number((await searchParams).from); const sub = Number.isInteger(from) && from > 0 ? await adminSubmission(from) : undefined;
  if (!sub) return <ListingForm auto={auto} title="새 매물 올리기" value={{}} photos={[]} subjects={s.subjects} action={saveListing.bind(null, null, null)} />;
  const num = (t: string) => /^[\d.,]+$/.test(t) ? Number(t.replace(/,/g, '')) : null;
  const memo = [['학원명', sub.academy_name], ['면적', sub.area], ['보증금', sub.deposit], ['월세', sub.rent], ['권리금', sub.premium], ['월매출', sub.revenue], ['월순익', sub.profit]].filter((x) => x[1]).map((x) => x.join(': ')).join('\n');
  const value: Partial<Listing> = { deal: sub.deal, category: sub.category, subject: sub.subject, sido: sub.sido, sigungu: sub.sigungu, dong: sub.dong, detail_address: sub.detail_address, area: null, deposit: num(sub.deposit), rent: num(sub.rent), profit: sub.profit, students: sub.students,
    floor: sub.floor.replace(/층$/, ''), total_floors: sub.total_floors.replace(/층$/, ''), description: sub.description, owner_name: sub.name, owner_phone: sub.phone, admin_memo: memo && `고객이 적은 내용\n${memo}` };
  const photos = (await submissionPhotos(from)).filter((p) => !p.listing_id).map((p) => ({ id: p.id, is_public: false }));
  return <ListingForm auto={auto} title="새 매물 올리기" value={value} photos={photos} subjects={s.subjects} from={{ secret: sub.secret }} action={saveListing.bind(null, null, from)} />;
}
