'use client';
import { useEffect, useRef } from 'react';
/** 고른 지역이 목록 아래에 가려져 있으면 보이는 곳까지 목록만 움직인다 */
export function RegionList({ at, children }: { at?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const ul = ref.current; const on = ul?.querySelector<HTMLElement>('[aria-current]'); if (!ul || !on) return;
    const a = ul.getBoundingClientRect(); const b = on.getBoundingClientRect();
    if (b.top < a.top || b.bottom > a.bottom) ul.scrollTop += b.top - a.top - (a.height - b.height) / 2;
  }, [at]);
  return <ul ref={ref}>{children}</ul>;
}
