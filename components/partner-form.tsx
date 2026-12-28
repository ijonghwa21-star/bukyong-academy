'use client';
import { useState } from 'react';
import { savePartner } from '@/app/admin/actions';
import { PARTNER_COLORS } from '@/lib/options';
import type { Partner } from '@/lib/types';
import { ActionForm } from './action-form';
import { Field } from './fields';
import { PartnerBanner, type Banner } from './partner-banner';
import { uploadPhoto } from './upload';

const EMPTY: Banner = { name: '', job: '', phone: '', place: '', url: '', style: '글', color: '남색', photo: '', alt: '', ad: false };
export function PartnerForm({ id, value, after }: { id: number | null; value?: Partner; after?: React.ReactNode }) {
  const [p, setP] = useState<Banner>(value ?? EMPTY); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(''); const picture = p.style === '그림';
  const typed = (e: React.FormEvent<HTMLDivElement>) => {
    const t = e.target as HTMLInputElement; if (!t.name || !Object.hasOwn(EMPTY, t.name)) return;
    setP((o) => ({ ...o, [t.name]: t.type === 'checkbox' ? t.checked : t.value }));
  };
  async function pick(f: File) { setBusy(true); setMsg(''); try { const photo = await uploadPhoto(f, picture); setP((o) => ({ ...o, photo })); } catch (e) { setMsg((e as Error).message); } setBusy(false); }
  return <ActionForm action={savePartner.bind(null, id)} submit="저장하기" className="form keep" wait={busy} after={after}><div className="pt-edit" onChange={typed}>
    <div className="form">
      <p className="warn">업체의 허락을 받은 이름, 전화번호, 그림만 넣어 주세요. 홈페이지에 누구나 볼 수 있게 나옵니다.</p>
      <fieldset className="form"><legend className="sr">배너 모양</legend>
        <label className="ck"><input type="radio" name="style" value="글" defaultChecked={!picture} /> 글을 적으면 배너를 만들어 줍니다</label>
        <label className="ck"><input type="radio" name="style" value="그림" defaultChecked={picture} /> 업체에서 받은 배너 그림을 올립니다</label></fieldset>
      <Field label="업체 이름" name="name" required maxLength={30} defaultValue={p.name} />
      <div className="form" hidden={picture}>
        <Field label="전문 분야" hint="한 줄로 짧게" name="job" maxLength={40} defaultValue={p.job} />
        <Field label="위치" hint="예: 동래구청 앞" name="place" maxLength={40} defaultValue={p.place} />
        <fieldset className="field"><legend>배경색</legend><div className="swatches">{Object.entries(PARTNER_COLORS).map(([k, c]) => <label key={k} className="ck"><input type="radio" name="color" value={k} defaultChecked={p.color === k} /><i style={{ background: c }} />{k}</label>)}</div></fieldset>
      </div>
      <Field label="전화번호" name="phone" type="tel" maxLength={20} defaultValue={p.phone} />
      <Field label="홈페이지 주소" hint="없으면 비워 두세요. http:// 나 https:// 로 시작합니다" name="url" inputMode="url" maxLength={300} defaultValue={p.url} />
      <div className="field"><span>{picture ? '배너 그림' : '배경 사진'} <small>{picture ? '가로로 긴 그림이 잘 어울립니다. 잘리지 않고 그대로 나옵니다' : '없어도 됩니다. 글자가 읽히도록 배경색을 덮어 보여 줍니다'}</small></span><input type="hidden" name="photo" value={p.photo} />
        <div className="acts-row"><label className="btn file">{busy ? '올리는 중…' : p.photo ? '다른 그림으로 바꾸기' : '그림 고르기'}<input type="file" accept="image/*" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) pick(f); }} /></label>{p.photo && <button type="button" className="btn" onClick={() => setP((o) => ({ ...o, photo: '' }))}>그림 빼기</button>}</div>{msg && <p className="error" role="alert">{msg}</p>}</div>
      <div hidden={!picture}><Field label="그림에 적힌 내용" hint="그림을 볼 수 없는 손님에게 읽어 줍니다" name="alt" required={picture} maxLength={150} defaultValue={p.alt} /></div>
      <label className="ck"><input type="checkbox" name="ad" defaultChecked={p.ad} /> 광고 표시 (광고비를 받는 업체라면 꼭 켜 주세요)</label>
      <label className="ck strong"><input type="checkbox" name="shown" defaultChecked={value?.shown} /><span>홈페이지에 보이기<small>끄면 손님에게 보이지 않습니다</small></span></label>
    </div>
    <div className="pt-see"><h2>미리보기</h2><PartnerBanner p={p} still /><p className="tip">저장하면 이런 모습으로 나옵니다.</p></div>
  </div></ActionForm>;
}
