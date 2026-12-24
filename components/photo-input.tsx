'use client';
import { useEffect, useRef, useState } from 'react';
import { shrink } from './shrink';
/** 손님용 사진 첨부. 줄인 사진을 숨은 파일 칸(name)에 담아 폼과 함께 보낸다 */
export function PhotoInput({ name, max }: { name: string; max: number }) {
  const [items, setItems] = useState<{ file: File; url: string }[]>([]); const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false); const out = useRef<HTMLInputElement>(null);
  useEffect(() => { const d = new DataTransfer(); items.forEach((i) => d.items.add(i.file)); out.current!.files = d.files; }, [items]);
  async function add(list: File[]) {
    setBusy(true); const errs: string[] = []; const room = max - items.length; const next: typeof items = [];
    if (list.length > room) errs.push(`사진은 ${max}장까지 올릴 수 있어 앞의 사진만 넣었습니다.`);
    for (const f of list.slice(0, room)) try {
      let s = await shrink(f, 1400, 0.8); if (s.size > 700_000) s = await shrink(f, 1100, 0.6); // 한 번에 보낼 수 있는 크기에 맞춘다
      next.push({ file: s, url: URL.createObjectURL(s) });
    } catch (e) { errs.push((e as Error).message); }
    setItems((c) => [...c, ...next]); setMsg(errs.join(' ')); setBusy(false);
  }
  return <div><input ref={out} type="file" name={name} multiple hidden /><div className="pics">{items.map((p, i) => <figure key={p.url}><img src={p.url} alt={`첨부 사진 ${i + 1}`} /><button type="button" className="mini" onClick={() => { URL.revokeObjectURL(p.url); setItems(items.filter((x) => x !== p)); }}>빼기</button></figure>)}
    {items.length < max && <label className="add">{busy ? '사진을 줄이는 중…' : '사진 추가'}<input type="file" accept="image/*" multiple disabled={busy} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ''; if (l.length) add(l); }} /></label>}</div>
    {msg && <p className="error" role="alert">{msg}</p>}</div>;
}
