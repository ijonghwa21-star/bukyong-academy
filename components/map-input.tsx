'use client';
import { useEffect, useRef, useState } from 'react';
import { MAP_SOURCES } from '@/lib/options';
import { uploadPhoto } from './upload';
/** 직접 캡처한 지도 그림 한 장. 파일로 고르거나, 이 화면 아무 데서나 Ctrl+V 로 붙여 넣는다 */
export function MapInput({ auto, hide, onHide, id, source, place, secret, onChange, onBusy }: { auto: boolean; hide: boolean; onHide: (v: boolean) => void; id: string; source: string; place: string; secret: boolean; onChange: (id: string) => void; onBusy: (d: 1 | -1) => void }) {
  const [busy, setBusy] = useState(false); const [msg, setMsg] = useState(''); const take = useRef<(f: File) => void>(() => {});
  take.current = async (f) => {
    if (busy) return;
    setBusy(true); onBusy(1); setMsg('');
    try { onChange(await uploadPhoto(f, true)); } catch (e) { setMsg((e as Error).message); }
    setBusy(false); onBusy(-1);
  };
  useEffect(() => {
    const paste = (e: ClipboardEvent) => {
      const f = [...(e.clipboardData?.files ?? [])].find((x) => x.type.startsWith('image/'));
      if (!f || (e.target instanceof Element && e.target.closest('input, textarea') && e.clipboardData?.types.includes('text/plain'))) return; // 글을 붙여 넣는 중이면 그대로 둔다
      e.preventDefault(); take.current(f);
    };
    document.addEventListener('paste', paste); return () => document.removeEventListener('paste', paste);
  }, []);
  async function fromClipboard() {
    try {
      for (const it of await navigator.clipboard.read()) { const t = it.types.find((x) => x.startsWith('image/')); if (t) { take.current(new File([await it.getType(t)], '지도', { type: t })); return; } }
      setMsg('복사된 그림이 없습니다. 지도를 먼저 캡처해 주세요.');
    } catch { setMsg('이 브라우저에서는 버튼으로 붙여 넣을 수 없습니다. 키보드에서 Ctrl+V를 누르거나 파일로 골라 주세요.'); }
  }
  return <section className="sec"><h2>지도</h2>
    <p>{auto ? '지도는 자동으로 나옵니다. 동네 중심에서 반경 2km를 보여 주고, 매물 위치는 표시하지 않습니다.' : <>설정에 <a href="/admin/settings#map" target="_blank">카카오 지도 키</a>를 넣으면 동네 주변 지도가 자동으로 나옵니다.</>}</p>
    <label className="ck"><input type="checkbox" name="map_hidden" checked={hide} onChange={(e) => onHide(e.target.checked)} /> 이 매물에는 자동 지도를 숨기기</label>
    <h3>지도 그림 넣기 <small>선택 사항</small></h3>
    <p className={secret ? 'warn' : 'tip'}>{secret && <><strong>고객이 비밀매물로 접수한 건입니다. 지도로 위치가 드러나지 않게 특히 조심해 주세요.</strong><br /></>}다른 지도를 쓰고 싶을 때만 넣어 주세요. 넣으면 자동 지도 대신 나옵니다. 운영 중인 학원은 건물이나 학원 이름이 드러나지 않게 동네가 보이는 정도로 캡처해 주세요. 매물 사진이 비공개여도 지도는 손님에게 보입니다.</p>
    {id && <a className="map-pic" href={`/photo/${id}`} target="_blank" title="크게 보기"><img src={`/photo/${id}`} alt="넣은 지도 그림" /></a>}
    <div className="acts-row"><button type="button" className="btn" disabled={busy} onClick={fromClipboard}>{busy ? '올리는 중…' : '캡처한 지도 붙여넣기 (Ctrl+V)'}</button>
      <label className="btn file">{id ? '다른 파일로 바꾸기' : '파일에서 고르기'}<input type="file" name="" accept="image/*" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) take.current(f); }} /></label>
      {id && <button type="button" className="btn" onClick={() => onChange('')}>지도 빼기</button>}
      {place && <a className="btn" href={`https://map.naver.com/p/search/${encodeURIComponent(place)}`} target="_blank" rel="noopener">네이버 지도 열기</a>}</div>
    {msg && <p className="error" role="alert">{msg}</p>}
    <label><span>지도 출처 <small>그림 아래에 작게 표시됩니다</small></span><input name="map_source" type="text" list="map-sources" maxLength={50} defaultValue={source} placeholder="예: 네이버 지도" /></label><datalist id="map-sources">{MAP_SOURCES.map((x) => <option key={x} value={x} />)}</datalist></section>;
}
