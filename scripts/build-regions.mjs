// 전국 시군구·읍면동 목록 만들기: node scripts/build-regions.mjs <legal-dong.tsv>
// 자료: https://github.com/now-start/kr-admin-codes (MIT), data/v1/legal-dong.tsv
import { readFileSync, writeFileSync } from 'node:fs';
const FIRST = ['부산광역시', '울산광역시', '경상남도'];
const today = new Date().toISOString().slice(0, 10);
const map = new Map();
for (const line of readFileSync(process.argv[2], 'utf8').split(/\r?\n/).slice(1)) {
  const [, sido, sgg, emd, , from, to] = line.split('\t');
  if (!sido || !emd || to || from > today) continue;
  const g = sgg || sido.replace('특별자치시', '시');
  if (!map.has(sido)) map.set(sido, new Map());
  const m = map.get(sido);
  if (!m.has(g)) m.set(g, new Set());
  m.get(g).add(emd);
}
const rank = s => { const i = FIRST.indexOf(s); return i < 0 ? 99 : i; };
const ko = (a, b) => a.localeCompare(b, 'ko');
const out = {};
for (const s of [...map.keys()].sort((a, b) => rank(a) - rank(b))) {
  out[s] = {};
  for (const g of [...map.get(s).keys()].sort(ko)) out[s][g] = [...map.get(s).get(g)].sort(ko);
}
writeFileSync(new URL('../public/regions.json', import.meta.url), JSON.stringify(out));
for (const s in out) console.log(s, Object.keys(out[s]).length, Object.values(out[s]).flat().length);
