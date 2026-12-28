/** 숫자만 적은 전화번호에 줄표를 넣는다. 줄표가 없으면 엑셀이 숫자로 읽어 앞의 0을 지운다 */
export function phone(v: string) {
  const d = v.replace(/^\s*\+82[\s-]*0?/, '0').replace(/[\s().-]/g, '');
  if (!/^\d+$/.test(d)) return v;
  const m = d.match(/^(02|0505|0\d{2})(\d{3,4})(\d{4})$/) ?? d.match(/^(1\d{3})(\d{4})$/);
  return m ? m.slice(1).join('-') : v;
}
/** 엑셀이 수식으로 실행하거나 앞의 0을 지울 수 있는 칸은 앞에 ' 를 붙여 글자로 남긴다 */
function cell(v: unknown) {
  let s = v === null || v === undefined ? '' : String(v).replace(/\r\n?/g, '\n');
  if (/^[\s\u0000]*[=+\-@＝＋－＠]/.test(s) || /^[\t\r\n]/.test(s) || /^0\d+$/.test(s)) s = `'${s}`;
  return /[",\n]/.test(s) || /^\s|\s$/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
}
/** 엑셀에서 한글이 깨지지 않도록 맨 앞에 BOM 을 넣는다 */
export const csv = (rows: unknown[][]) => `\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`;
