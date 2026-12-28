'use client';
import { useState } from 'react';
/** 매물 상세의 사진 자리. 지도 그림(map)이 있으면 맨 앞에 두고, 아무것도 없으면 한 줄 안내만 보여 준다 */
export function Gallery({ ids, title, mode, map, source }: { ids: string[]; title: string; mode: string; map: boolean; source: string }) {
  const [at, setAt] = useState(0); const isMap = map && at === 0; const name = (i: number) => map ? (i ? `사진 ${i}` : '지도') : `사진 ${i + 1}`;
  if (!ids.length) return <p className="nopic">사진은 상담 시 보여 드립니다.</p>;
  return <><a className={isMap ? 'big map' : 'big'} href={`/photo/${ids[at]}`} target="_blank" title="크게 보기"><img src={`/photo/${ids[at]}`} alt={`${title} ${name(at)}`} /></a>
    {isMap && <p className="more src">{source ? `지도 출처: ${source} · ` : ''}지도를 누르면 크게 볼 수 있습니다.</p>}
    {ids.length > 1 && <div className="thumbs">{ids.map((id, i) => <button key={id} type="button" aria-label={`${name(i)} 보기`} aria-pressed={i === at} onClick={() => setAt(i)}><img src={`/photo/${id}`} alt="" loading="lazy" /></button>)}</div>}
    {mode === 'some' ? <p className="more">나머지 사진은 상담 시 보여 드립니다.</p> : ids.length === (map ? 1 : 0) && <p className="more">사진은 상담 시 보여 드립니다.</p>}</>;
}
