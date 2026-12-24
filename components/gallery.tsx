'use client';
import { useState } from 'react';
export function Gallery({ ids, title, partial }: { ids: string[]; title: string; partial: boolean }) {
  const [at, setAt] = useState(0);
  if (!ids.length) return <div className="big"><span className="lock">사진은 상담 시<br />보여 드립니다</span></div>;
  return <><a className="big" href={`/photo/${ids[at]}`} target="_blank" title="크게 보기"><img src={`/photo/${ids[at]}`} alt={`${title} 사진 ${at + 1}`} /></a>
    {ids.length > 1 && <div className="thumbs">{ids.map((id, i) => <button key={id} type="button" aria-label={`사진 ${i + 1} 보기`} aria-pressed={i === at} onClick={() => setAt(i)}><img src={`/photo/${id}`} alt="" loading="lazy" /></button>)}</div>}
    {partial && <p className="more">나머지 사진은 상담 시 보여 드립니다.</p>}</>;
}
