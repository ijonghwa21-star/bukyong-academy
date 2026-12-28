'use client';
import { useRef, useState } from 'react';
import { area as areaText, won } from '@/lib/format';
import { CATEGORIES, DEALS, MAX_PHOTOS, PREMIUM_MODES, PROGRESS, STATUSES, VATS } from '@/lib/options';
import type { Listing, Photo, Result } from '@/lib/types';
import { ActionButton, ActionForm } from './action-form';
import { Area, Field, Pick } from './fields';
import { MapInput } from './map-input';
import { RegionSelect } from './region-select';
import { uploadPhoto } from './upload';

type Props = { title: string; auto: boolean; value: Partial<Listing>; photos: Photo[]; subjects: string[]; from?: { secret: boolean }; action: (fd: FormData) => Promise<Result>; remove?: () => Promise<Result> };
const MODES = [['none', '비공개', '"상담 시 보여 드립니다"로 표시'], ['some', '일부 공개', '고른 사진만 보임'], ['all', '전체 공개', '사진이 모두 보임']];
export function ListingForm({ title, auto, value: v, photos: saved, subjects, from, action, remove }: Props) {
  const first = saved.filter((p) => !p.is_map);
  const [hide, setHide] = useState(!!v.map_hidden); const [map, setMap] = useState(saved.find((p) => p.is_map)?.id ?? ''); const [photos, setPhotos] = useState(first); const [mode, setMode] = useState(v.photo_mode ?? 'none'); const [status, setStatus] = useState(v.status ?? '숨김'); const [profitOpen, setProfitOpen] = useState(!!v.profit_public);
  const [deal, setDeal] = useState(v.deal || '임대'); const [prem, setPrem] = useState(v.premium_mode || '상담'); const [place, setPlace] = useState([v.sido, v.sigungu, v.dong].filter(Boolean).join(' '));
  const [n, setN] = useState<Record<string, string>>(() => Object.fromEntries((['sale_price', 'deposit', 'rent', 'premium', 'area', 'floor', 'total_floors', 'approved_on', 'move_in', 'parking', 'direction', 'maintenance', 'building_use'] as const).map((k) => [k, v[k] === null || v[k] === undefined ? '' : String(v[k])])));
  const [busy, setBusy] = useState(0); const [msg, setMsg] = useState(''); const count = useRef(first.length);
  const num = (k: string) => { const x = Number((n[k] ?? '').replace(/,/g, '')); return n[k] && Number.isFinite(x) ? x : null; };
  const change = (e: React.FormEvent<HTMLDivElement>) => { const t = e.target as HTMLInputElement; if (t.name in n) setN((c) => ({ ...c, [t.name]: t.value })); };
  async function add(list: File[]) {
    const errs: string[] = []; const room = MAX_PHOTOS - count.current; const take = list.slice(0, room);
    if (list.length > room) errs.push(`사진은 ${MAX_PHOTOS}장까지 올릴 수 있어 앞의 사진만 넣었습니다.`);
    count.current += take.length; setBusy((b) => b + take.length); setMsg('');
    for (const f of take) {
      try {
        const id = await uploadPhoto(f);
        setPhotos((c) => [...c, { id, is_public: false }]);
      } catch (e) { count.current--; errs.push((e as Error).message); }
      setBusy((b) => b - 1);
    }
    setMsg(errs.join(' '));
  }
  const move = (i: number, to: number) => setPhotos((c) => { const a = [...c]; a.splice(to, 0, ...a.splice(i, 1)); return a; });
  const open = photos.filter((p) => mode === 'all' || (mode === 'some' && p.is_public)).length;
  const missing = [deal === '매매' ? !n.sale_price && '매매가' : (!n.deposit || !n.rent) && '보증금·월세', !n.area && '전용면적', !n.floor && '해당 층', !n.total_floors && '총 층수', !n.building_use && '건축물 용도', !n.approved_on && '사용승인일', !n.move_in && '입주 가능일', !n.parking && '주차', !n.direction && '방향', !n.maintenance && '관리비'].filter(Boolean);
  const see: [boolean, string, string][] = status !== '공개' ? [[false, '매물 전체', status === '숨김' ? '공개 상태를 "공개"로 바꾸면 보입니다' : '거래가 끝나 목록에서 내려갑니다']]
    : [[true, '지역', place || '지역을 골라 주세요'], [true, '가격과 건물 정보', '적은 항목만 나옵니다'], [!!map || (auto && !hide), '지도', map ? '넣은 지도 그림이 사진 자리에 나옵니다' : hide ? '숨기기로 했습니다' : auto ? '동네 주변 2km가 자동으로 나옵니다' : '설정에 카카오 지도 키를 넣으면 자동으로 나옵니다'], [open > 0, '사진', open ? `${photos.length}장 중 ${open}장` : '"상담 시 보여 드립니다"'], [profitOpen, '월순익', profitOpen ? '적은 금액이 나옵니다' : '"상담 시 안내"'], [false, '상세 주소', '관리자만'], [false, '원장님 정보와 메모', '관리자만']];
  const money = (label: string, k: string) => <Field label={label} hint={num(k) ? won(num(k)) : '만원'} name={k} inputMode="decimal" defaultValue={n[k]} />;
  return <div className="ed" onInput={change}><h1>{title}</h1>
    <ActionForm action={action} wait={busy > 0} submit={busy ? '사진을 올리는 중…' : '저장하기'} className="edform" after={remove && <ActionButton action={remove} label="삭제하기" className="btn danger" ask="이 매물과 사진, 이전 판을 모두 삭제할까요? 이전 판에 있는 원장님 이름과 연락처까지 지우므로 되돌릴 수 없습니다. 거래가 끝난 매물은 '거래완료'로 바꾸면 기록이 남습니다." />}>
      {from && <section className={`sec ${from.secret ? 'secret' : ''}`}><p>{from.secret && <strong>고객이 비밀매물로 접수한 건입니다. 공개하기 전에 꼭 동의를 받으세요. </strong>}고객이 적은 내용을 옮겨 왔습니다. 제목과 가격을 확인하고, 공개할 내용만 남겨 주세요.</p></section>}
      <section className="sec"><h2>기본 정보</h2><div className="g three"><Field wide label="매물 제목" name="title" required maxLength={100} defaultValue={v.title} placeholder="예: 좌동 학원가 3층, 강의실 5개 영수학원" />
        <Pick label="종류" name="category" options={CATEGORIES} value={v.category || '학원'} /><Pick label="과목" name="subject" options={subjects} value={v.subject} empty="해당 없음" />
        <label>거래 형태<select name="deal" value={deal} onChange={(e) => setDeal(e.target.value)}>{DEALS.map((d) => <option key={d}>{d}</option>)}</select></label>
        <label>공개 상태<select name="status" value={status} onChange={(e) => setStatus(e.target.value)}>{STATUSES.map((d) => <option key={d}>{d}</option>)}</select></label><Pick label="진행 상태" name="progress" options={PROGRESS} value={v.progress || '계약가능'} />
        <label className="ck low"><input type="checkbox" name="featured" defaultChecked={v.featured} /> 추천 매물로 표시</label></div></section>
      <section className="sec"><h2>지역</h2><RegionSelect sido={v.sido} sigungu={v.sigungu} dong={v.dong} onPick={setPlace} /><Field label="상세 주소" hint="관리자만 봅니다" name="detail_address" defaultValue={v.detail_address} placeholder="건물명, 호수" /></section>
      <section className="sec"><h2>가격과 운영</h2><div className="g three"><div className="pass" hidden={deal !== '매매'}>{money('매매가', 'sale_price')}</div><div className="pass" hidden={deal === '매매'}>{money('보증금', 'deposit')}</div><div className="pass" hidden={deal === '매매'}>{money('월세', 'rent')}</div>
        <label>부가세<select name="vat" defaultValue={v.vat ?? ''}>{VATS.map((x) => <option key={x} value={x}>{x || '표시 안 함'}</option>)}</select></label>
        <label>권리금<select name="premium_mode" value={prem} onChange={(e) => setPrem(e.target.value)}>{PREMIUM_MODES.map((d) => <option key={d}>{d}</option>)}</select></label><div className="pass" hidden={prem !== '금액' && prem !== '절충'}>{money('권리금 금액', 'premium')}</div>
        <Field label="관리비" name="maintenance" defaultValue={v.maintenance} placeholder="예: 월평균 30만원" /><Field label="현원" name="students" defaultValue={v.students} placeholder="예: 45" /><Field label="월순익" name="profit" defaultValue={v.profit} placeholder="예: 700만원" />
        <label className="ck w"><input type="checkbox" name="profit_public" checked={profitOpen} onChange={(e) => setProfitOpen(e.target.checked)} /> 월순익을 손님에게 공개</label></div></section>
      <section className="sec"><h2>건물 정보</h2><div className="g three"><Field label="전용면적" hint={areaText(num('area')) || '㎡'} name="area" inputMode="decimal" defaultValue={n.area} /><Field label="해당 층" name="floor" defaultValue={v.floor} placeholder="예: 3" /><Field label="총 층수" name="total_floors" defaultValue={v.total_floors} placeholder="예: 7" />
        <Field label="건축물 용도" name="building_use" defaultValue={v.building_use} placeholder="예: 제2종 근린생활시설" /><Field label="사용승인일" name="approved_on" defaultValue={v.approved_on} placeholder="예: 1998.05.14" /><Field label="입주 가능일" name="move_in" defaultValue={v.move_in} placeholder="예: 협의" />
        <Field label="주차" name="parking" defaultValue={v.parking} placeholder="예: 건물 총 18대" /><Field label="방향" name="direction" defaultValue={v.direction} placeholder="예: 주출입구 기준 남향" /></div></section>
      <MapInput auto={auto} hide={hide} onHide={setHide} id={map} source={v.map_source ?? ''} place={place} secret={!!(v.secret || from?.secret)} onChange={setMap} onBusy={(d) => setBusy((b) => b + d)} />
      <section className="sec"><h2>매물 사진</h2><fieldset className="pick"><legend className="sr">사진 공개 방식</legend>{MODES.map(([k, t, d]) => <label key={k}><input type="radio" name="photo_mode" value={k} checked={mode === k} onChange={() => setMode(k)} /><span>{t}<small>{d}</small></span></label>)}</fieldset>
        <input type="hidden" name="photos" value={JSON.stringify([...(map ? [{ id: map, is_public: true, is_map: true }] : []), ...photos])} />
        <div className="pics">{photos.map((p, i) => { const on = mode === 'all' || (mode === 'some' && p.is_public); return <figure key={p.id} className={on ? '' : 'dim'}><img src={`/photo/${p.id}`} alt={`매물 사진 ${i + 1}`} />
          <figcaption>{mode === 'some' ? <label className="ck"><input type="checkbox" checked={p.is_public} onChange={(e) => setPhotos(photos.map((x) => x === p ? { ...x, is_public: e.target.checked } : x))} /> 공개</label> : <span>{on ? '공개' : '비공개'}</span>}
            <span>{i > 0 && <button type="button" className="mini" onClick={() => move(i, i - 1)} aria-label={`사진 ${i + 1} 앞으로 옮기기`}>앞으로</button>}<button type="button" className="mini" onClick={() => { count.current--; setPhotos(photos.filter((x) => x !== p)); }} aria-label={`사진 ${i + 1} 빼기`}>빼기</button></span></figcaption></figure>; })}
          {photos.length + busy < MAX_PHOTOS && <label className="add">{busy ? `${busy}장 올리는 중…` : '사진 추가'}<input type="file" accept="image/*" multiple onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ''; if (l.length) add(l); }} /></label>}</div>{msg && <p className="error" role="alert">{msg}</p>}
        <Area label="상세 설명" name="description" rows={10} maxLength={10000} defaultValue={v.description} /></section>
      <section className="sec"><h2>관리자만 보는 정보</h2><div className="g"><Field label="원장님 이름" name="owner_name" defaultValue={v.owner_name} /><Field label="연락처" name="owner_phone" type="tel" defaultValue={v.owner_phone} /></div><Area label="메모" name="admin_memo" rows={4} maxLength={5000} defaultValue={v.admin_memo} /></section>
    </ActionForm>
    <aside className="sec see"><h2>손님에게 보이는 것</h2><ul aria-live="polite">{see.map(([ok, t, d]) => <li key={t} className={ok ? 'y' : 'n'}><b>{ok ? '보임' : '안 보임'}</b><span>{t}<small>{d}</small></span></li>)}</ul>
      {missing.length > 0 && <p className="warn"><strong>매물 광고에 필요한 항목이 비어 있습니다.</strong> {missing.join(', ')}</p>}</aside></div>;
}
