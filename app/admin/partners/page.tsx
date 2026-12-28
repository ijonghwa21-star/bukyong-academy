import Link from 'next/link';
import { movePartner, showPartner } from '@/app/admin/actions';
import { ActionButton } from '@/components/action-form';
import { PartnerBanner } from '@/components/partner-banner';
import { adminPartners } from '@/lib/data';
import { gate } from '@/lib/gate';
import { MAX_PARTNERS } from '@/lib/options';
export default async function Page() {
  await gate(); const rows = await adminPartners();
  return <><div className="head"><h1>협력업체</h1>{rows.length < MAX_PARTNERS && <Link className="btn go" href="/admin/partners/new">협력업체 추가</Link>}</div>
    <p className="tip">첫 화면에 아래 순서대로 나옵니다. 컴퓨터에서는 왼쪽 칸, 휴대폰에서는 매물 목록 아래입니다. {MAX_PARTNERS}곳까지 넣을 수 있습니다(지금 {rows.length}곳).</p>
    {rows.length ? <ol className="pt-list">{rows.map((p, i) => <li key={p.id} className="sec"><PartnerBanner p={p} still /><div><h2><Link href={`/admin/partners/${p.id}`}>{p.name}</Link></h2><p className={p.shown ? 'on' : 'off'}>{p.shown ? '홈페이지에 보임' : '숨김 (손님에게 안 보임)'}</p>
      <div className="acts-row"><ActionButton action={showPartner.bind(null, p.id, !p.shown)} label={p.shown ? '숨기기' : '홈페이지에 보이기'} className={p.shown ? 'btn' : 'btn go'} /><Link className="btn" href={`/admin/partners/${p.id}`}>고치기</Link>{i > 0 && <ActionButton action={movePartner.bind(null, p.id, -1)} label="위로" />}{i < rows.length - 1 && <ActionButton action={movePartner.bind(null, p.id, 1)} label="아래로" />}</div></div></li>)}</ol>
      : <p className="none">아직 넣은 협력업체가 없습니다. 손님 화면에는 협력업체 자리가 보이지 않습니다.</p>}</>;
}
