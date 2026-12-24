'use client';
import { useEffect, useState } from 'react';
type Regions = Record<string, Record<string, string[]>>;
export function RegionSelect({ sido = '부산광역시', sigungu = '', dong = '', onPick }: { sido?: string; sigungu?: string; dong?: string; onPick?: (text: string) => void }) {
  const [all, setAll] = useState<Regions>({}); const [v, setV] = useState([sido || '부산광역시', sigungu, dong]); const [bad, setBad] = useState(false);
  useEffect(() => { fetch('/regions.json').then((r) => r.json()).then(setAll).catch(() => setBad(true)); }, []);
  const set = (n: string[]) => { setV(n); onPick?.(n.filter(Boolean).join(' ')); };
  const opts = (list: string[], cur: string) => <><option value="">선택</option>{(cur && !list.includes(cur) ? [cur, ...list] : list).map((x) => <option key={x}>{x}</option>)}</>;
  return <><div className="g three">
    <label>시·도<select name="sido" required value={v[0]} onChange={(e) => set([e.target.value, '', ''])}>{opts(Object.keys(all), v[0])}</select></label>
    <label>시·군·구<select name="sigungu" required value={v[1]} onChange={(e) => set([v[0], e.target.value, ''])}>{opts(Object.keys(all[v[0]] ?? {}), v[1])}</select></label>
    <label>읍·면·동<select name="dong" required value={v[2]} onChange={(e) => set([v[0], v[1], e.target.value])}>{opts(all[v[0]]?.[v[1]] ?? [], v[2])}</select></label></div>
    {bad && <p className="error" role="alert">지역 목록을 불러오지 못했습니다. 화면을 새로 고쳐 주세요.</p>}</>;
}
