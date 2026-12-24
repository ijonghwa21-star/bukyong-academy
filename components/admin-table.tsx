'use client';
import { useState } from 'react';
type Row = { key: number; text: string; tag: string; cells: React.ReactNode[] };
export function AdminTable({ head, rows, tags, tagLabel }: { head: string[]; rows: Row[]; tags?: readonly string[]; tagLabel?: string }) {
  const [q, setQ] = useState(''); const [tag, setTag] = useState(''); const [max, setMax] = useState(100);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hit = rows.filter((r) => (!tag || r.tag === tag) && words.every((w) => r.text.toLowerCase().includes(w)));
  return <><div className="tools"><input type="search" placeholder="검색" aria-label="검색" value={q} onChange={(e) => setQ(e.target.value)} />{tags && <select aria-label={tagLabel} value={tag} onChange={(e) => setTag(e.target.value)}><option value="">{tagLabel} 전체</option>{tags.map((t) => <option key={t}>{t}</option>)}</select>}<span>{hit.length}건</span></div>
    {hit.length ? <div className="tbl"><table><thead><tr>{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{hit.slice(0, max).map((r) => <tr key={r.key}>{r.cells.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div> : <p className="none">찾는 내용이 없습니다.</p>}
    {hit.length > max && <button className="btn" onClick={() => setMax(max + 100)}>더 보기</button>}</>;
}
