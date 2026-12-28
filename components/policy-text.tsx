import { Fragment } from 'react';
import { telHref } from '@/lib/format';
import type { Settings } from '@/lib/options';

const LINK = /\*\*(.+?)\*\*|\{(전화|이메일)\}|(?<![\w@.-])((?:https?:\/\/)?(?:[a-z0-9-]+\.)+(?:kr|com|net|org)(?:\/[\w./?=&%-]*)?)/gi;
/** 처리방침 글을 화면에 그린다. ## 제목, - 목록, **굵게** 만 알아듣고 나머지는 글 그대로 보여 준다 */
export function PolicyText({ text, s }: { text: string; s: Settings }) {
  const tels = [s.phone, s.mobile].filter(Boolean); const blank = (l: string) => (l.includes('{대표}') && !s.owner) || (l.includes('{전화}') && !tels.length) || (l.includes('{이메일}') && !s.email);
  const inline = (l: string) => {
    const t = l.replaceAll('{사무소}', s.office_name).replaceAll('{대표}', s.owner); const out: React.ReactNode[] = []; let at = 0;
    for (const m of t.matchAll(LINK)) {
      out.push(t.slice(at, m.index)); at = m.index + m[0].length; const key = m.index;
      if (m[1]) out.push(<strong key={key}>{m[1]}</strong>);
      else if (m[2] === '전화') out.push(...tels.map((x, i) => <Fragment key={`${key}-${i}`}>{i > 0 && ', '}<a href={telHref(x)}>{x}</a></Fragment>));
      else if (m[2]) out.push(<a key={key} href={`mailto:${s.email}`}>{s.email}</a>);
      else out.push(<a key={key} href={/^https?:/i.test(m[3]) ? m[3] : `https://${m[3]}`} target="_blank" rel="noopener">{m[3]}</a>);
    }
    return [...out, t.slice(at)];
  };
  const blocks: { tag: 'h2' | 'li' | 'p'; lines: string[] }[] = []; let open = false;
  for (const l of text.split('\n').map((x) => x.trim())) {
    if (!l) { open = false; continue; }
    if (blank(l)) continue;
    if (l.startsWith('## ')) { blocks.push({ tag: 'h2', lines: [l.slice(3)] }); open = false; }
    else if (l.startsWith('- ')) { blocks.push({ tag: 'li', lines: [l.slice(2)] }); open = true; }
    else if (open) blocks.at(-1)!.lines.push(l);
    else { blocks.push({ tag: 'p', lines: [l] }); open = true; }
  }
  const draw = (b: (typeof blocks)[number]) => b.lines.map((l, i) => <Fragment key={i}>{i > 0 && <br />}{inline(l)}</Fragment>);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.tag === 'li') { const from = i; while (blocks[i + 1]?.tag === 'li') i++; out.push(<ul key={from}>{blocks.slice(from, i + 1).map((x, j) => <li key={j}>{draw(x)}</li>)}</ul>); }
    else out.push(b.tag === 'h2' ? <h2 key={i}>{draw(b)}</h2> : <p key={i}>{draw(b)}</p>);
  }
  return out;
}
