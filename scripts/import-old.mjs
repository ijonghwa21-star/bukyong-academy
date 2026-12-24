/* 기존 홈페이지 매물을 한 번 옮길 때 쓴다. 이미 있는 매물번호는 건드리지 않으므로 여러 번 실행해도 된다.
   사용: node scripts/import-old.mjs  (DATABASE_URL 이 있으면 그 데이터베이스, 없으면 이 컴퓨터의 .data) */
import { readFileSync, mkdirSync } from 'node:fs';
import { SCHEMA } from '../lib/schema.ts';
const rows = JSON.parse(readFileSync(new URL('../_이전자료/기존매물.json', import.meta.url), 'utf8'));
const cols = Object.keys(rows[0]);
const sql = `insert into listings (${cols}, updated_at) select ${cols}, created_at from jsonb_populate_recordset(null::listings, $1::jsonb) on conflict (id) do nothing returning id`;
let run, close, exec;
if (process.env.DATABASE_URL) {
  const { default: pg } = await import('pg'); const c = new pg.Client(process.env.DATABASE_URL); await c.connect();
  exec = (s) => c.query(s); run = (s, p) => c.query(s, p); close = () => c.end();
} else {
  const { PGlite } = await import('@electric-sql/pglite'); const dir = process.env.LOCAL_DATA_DIR || '.data'; mkdirSync(dir, { recursive: true });
  const d = await PGlite.create(`${dir}/db`); exec = (s) => d.exec(s); run = (s, p) => d.query(s, p); close = () => d.close();
}
await exec(SCHEMA);
const r = await run(sql, [JSON.stringify(rows)]);
console.log(`자료 ${rows.length}건 중 ${r.rows.length}건을 새로 넣었습니다.`);
console.log((await run('select status, count(*)::int as n from listings group by 1 order by 1')).rows);
await close();
