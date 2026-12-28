'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import type { Result } from '@/lib/types';
type Row = { key: number; text: string; tag: string; cells: React.ReactNode[]; flag?: boolean };
export function AdminTable({ head, rows, tags, tagLabel, bulk, flagLabel }: { head: string[]; rows: Row[]; tags?: readonly string[]; tagLabel?: string; flagLabel?: string; bulk?: (ids: number[], tag: string) => Promise<Result> }) {
  const [q, setQ] = useState(''); const [tag, setTag] = useState(''); const [max, setMax] = useState(100);
  const [flag, setFlag] = useState(false); const [ready, setReady] = useState(false);
  // 매물을 차례로 고칠 때 저장하고 돌아와도 고른 조건이 남아 있게 한다
  useEffect(() => { if (flagLabel) try { const s = JSON.parse(sessionStorage.getItem('admin-table') ?? '{}'); setQ(s.q ?? ''); setTag(s.tag ?? ''); setFlag(!!s.flag); } catch {} setReady(true); }, [flagLabel]);
  useEffect(() => { if (flagLabel && ready) try { sessionStorage.setItem('admin-table', JSON.stringify({ q, tag, flag })); } catch {} }, [flagLabel, ready, q, tag, flag]);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hit = rows.filter((r) => (!tag || r.tag === tag) && (!flag || r.flag) && words.every((w) => r.text.toLowerCase().includes(w)));
  const router = useRouter(); const [busy, start] = useTransition(); const [picked, setPicked] = useState<Set<number>>(new Set()); const [msg, setMsg] = useState<Result>({});
  const chosen = hit.filter((r) => picked.has(r.key)); const all = hit.length > 0 && chosen.length === hit.length;
  const apply = (t: string) => { if (bulk && confirm(`고른 ${chosen.length}건을 "${t}" 상태로 바꿀까요?`)) start(async () => { const r = await bulk(chosen.map((c) => c.key), t).catch((): Result => ({ error: '바꾸지 못했습니다. 다시 시도해 주세요.' })); setMsg(r); if (!r.error) { setPicked(new Set()); router.refresh(); } }); };
  return <><div className="tools"><input type="search" placeholder="검색" aria-label="검색" value={q} onChange={(e) => setQ(e.target.value)} />{tags && <select aria-label={tagLabel} value={tag} onChange={(e) => setTag(e.target.value)}><option value="">{tagLabel} 전체</option>{tags.map((t) => <option key={t}>{t}</option>)}</select>}{flagLabel && <label className="ck"><input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} /> {flagLabel}</label>}<span>{hit.length}건</span></div>
    {bulk && hit.length > 0 && <div className="tools bulk"><label className="ck"><input type="checkbox" checked={all} onChange={() => setPicked(all ? new Set() : new Set(hit.map((r) => r.key)))} /> 검색된 {hit.length}건 모두 고르기</label>{chosen.length > 0 && <><b>{chosen.length}건 고름</b>{tags?.map((t) => <button key={t} type="button" className="btn" disabled={busy} onClick={() => apply(t)}>{t} 상태로 바꾸기</button>)}</>}{msg.error && <span className="error" role="alert">{msg.error}</span>}{msg.done && <span className="ok-msg" role="status">{msg.done}</span>}</div>}
    {hit.length ? <div className="tbl"><table><thead><tr>{bulk && <th>선택</th>}{head.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{hit.slice(0, max).map((r) => <tr key={r.key}>{bulk && <td className="sel"><input type="checkbox" aria-label={`${r.key}번 고르기`} checked={picked.has(r.key)} onChange={() => setPicked((c) => { const n = new Set(c); if (!n.delete(r.key)) n.add(r.key); return n; })} /></td>}{r.cells.map((c, i) => <td key={i} data-l={head[i]}>{c}</td>)}</tr>)}</tbody></table></div> : <p className="none">찾는 내용이 없습니다.</p>}
    {hit.length > max && <button className="btn" onClick={() => setMax(max + 100)}>더 보기</button>}</>;
}
