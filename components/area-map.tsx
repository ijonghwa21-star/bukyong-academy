'use client';
import { useEffect, useRef, useState } from 'react';

/* 카카오 지도로 동네 주변 2km를 보여 준다.
   - 카카오에는 공개된 시·도, 시·군·구, 읍·면·동 이름만 보낸다. 상세 주소와 매물 번호는 이 파일에 넘기지 않는다.
   - 매물 위치 표시는 넣지 않는다. 원의 중심은 매물이 아니라 동네의 중심이라 같은 동네 매물은 지도가 모두 같다.
   - 찾은 좌표는 카카오 정책에 따라 어디에도 저장하지 않는다. */
export const RADIUS = 2000;
type LatLng = object;
type Found = { x: string; y: string; address_type: string; address?: { region_2depth_name?: string; region_3depth_name?: string; region_3depth_h_name?: string } | null };
type Maps = {
  load(fn: () => void): void; LatLng: new (y: number, x: number) => LatLng;
  Map: new (el: HTMLElement, o: object) => { setBounds(b: object, ...pad: number[]): void; setZoomable(v: boolean): void; setDraggable(v: boolean): void };
  Circle: new (o: object) => { getBounds(): object };
  services: { Geocoder: new () => { addressSearch(q: string, cb: (r: Found[], status: string) => void): void }; Status: { OK: string; ZERO_RESULT: string } };
};
type Why = 'script' | 'search' | 'none' | 'slow';
const WAIT = 10_000;
const store: { key?: string; maps?: Promise<Maps> } = {};
const fail = (why: Why) => Object.assign(new Error(why), { why });

function loadKakao(key: string): Promise<Maps> {
  if (store.maps && store.key === key) return store.maps;
  const w = window as unknown as { kakao?: { maps?: Maps } }; delete w.kakao; // 관리자 설정에서 키를 바꾼 경우
  store.key = key;
  const p = new Promise<Maps>((ok, no) => {
    const s = document.createElement('script'); s.async = true;
    s.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&libraries=services&autoload=false`;
    s.onload = () => { const m = w.kakao?.maps; if (m) m.load(() => ok(m)); else no(fail('script')); };
    s.onerror = () => { s.remove(); no(fail('script')); };
    setTimeout(() => no(fail('slow')), WAIT);
    document.head.append(s);
  });
  p.catch(() => { if (store.maps === p) store.maps = undefined; });
  return store.maps = p;
}
const search = (m: Maps, q: string) => new Promise<Found[]>((ok, no) => {
  setTimeout(() => no(fail('slow')), WAIT);
  new m.services.Geocoder().addressSearch(q, (r, st) => st === m.services.Status.OK ? ok(r) : st === m.services.Status.ZERO_RESULT ? ok([]) : no(fail('search')));
});
/** 비슷한 이름의 다른 동네가 섞여 올 수 있어 시·군·구와 동 이름이 같은 지역만 쓴다 */
async function center(m: Maps, sido: string, sigungu: string, dong: string) {
  const gu = (r: Found) => r.address_type === 'REGION' && (sigungu === '세종시' || r.address?.region_2depth_name === sigungu);
  const base = [sido, sigungu !== '세종시' && sigungu].filter(Boolean).join(' ');
  if (dong) {
    const hit = (await search(m, `${base} ${dong}`)).find((r) => gu(r) && [r.address?.region_3depth_name, r.address?.region_3depth_h_name].includes(dong));
    if (hit) return { at: hit, name: dong };
  }
  const hit = (await search(m, base)).find((r) => gu(r) && !r.address?.region_3depth_name);
  if (!hit) throw fail('none');
  return { at: hit, name: sigungu };
}
const HELP: Record<Why, string> = {
  script: '카카오가 이 키를 받아 주지 않았습니다. JavaScript 키가 맞는지, 이 키의 "JavaScript SDK 도메인"에 아래 주소가 등록되어 있는지 확인해 주세요.',
  search: '키는 맞지만 동네를 찾지 못했습니다. 카카오 개발자 사이트의 카카오맵 "사용 설정"이 ON인지, 하루 사용량을 넘지 않았는지 확인해 주세요.',
  none: '카카오에서 시험용 동네를 찾지 못했습니다. 잠시 뒤 다시 확인해 주세요.',
  slow: '카카오의 응답이 늦습니다. 인터넷 연결을 확인하고 화면을 새로고침해 주세요.',
};
/** 불러오지 못하면 손님 화면에서는 조용히 사라지고, test 를 켠 관리자 화면에서만 까닭을 알려 준다 */
export function AreaMap({ mapKey, sido, sigungu, dong, test }: { mapKey: string; sido: string; sigungu: string; dong: string; test?: boolean }) {
  const box = useRef<HTMLDivElement>(null); const [name, setName] = useState(''); const [why, setWhy] = useState<Why>();
  useEffect(() => {
    let on = true; const el = box.current; if (!el) return;
    (async () => {
      const m = await loadKakao(mapKey); const c = await center(m, sido, sigungu, dong); if (!on) return;
      el.replaceChildren();
      const at = new m.LatLng(Number(c.at.y), Number(c.at.x));
      const map = new m.Map(el, { center: at, level: 7, draggable: false, scrollwheel: false, disableDoubleClick: true, disableDoubleClickZoom: true, keyboardShortcuts: false });
      const circle = new m.Circle({ map, center: at, radius: RADIUS, strokeWeight: 2, strokeColor: '#3a57c2', strokeOpacity: 0.55, fillColor: '#3a57c2', fillOpacity: 0.1 });
      map.setBounds(circle.getBounds(), 8, 8, 8, 8); map.setZoomable(false); map.setDraggable(false);
      setName(c.name);
    })().catch((e) => { if (on) setWhy(e?.why ?? 'script'); });
    return () => { on = false; };
  }, [mapKey, sido, sigungu, dong]);
  if (why) return test ? <><p className="error" role="alert">{HELP[why]}</p>{why === 'script' && <p className="steps">등록할 주소: <SiteOrigin /></p>}</> : null;
  return <figure className="area-map"><div ref={box} role="img" aria-label={`${name || dong || sigungu} 주변 지도`} /><figcaption>{name ? <>{name} 주변 지도입니다. 정확한 위치는 상담 시 알려 드립니다.</> : '동네 지도를 불러오는 중입니다.'}</figcaption></figure>;
}
export function SiteOrigin() {
  const [o, setO] = useState(''); useEffect(() => setO(location.origin), []);
  return <code>{o}</code>;
}
