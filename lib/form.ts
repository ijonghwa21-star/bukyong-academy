import 'server-only';
import regions from '@/public/regions.json';
import { LoginRequired } from './auth';
import type { Result } from './types';

export const REGIONS = regions as Record<string, Record<string, string[]>>;
/** 손님에게 그대로 보여 줘도 되는 안내 */
export class Notice extends Error {}

export function reader(fd: FormData) {
  const raw = (k: string) => { const v = fd.get(k); return typeof v === 'string' ? v.replace(/\r\n/g, '\n').trim() : ''; };
  return {
    text(k: string, label: string, max = 200, required = false) {
      const v = raw(k);
      if (required && !v) throw new Notice(`${label} 칸을 채워 주세요.`);
      if (v.length > max) throw new Notice(`${label} 칸은 ${max}자까지 적을 수 있습니다.`);
      return v;
    },
    pick(k: string, label: string, options: readonly string[], fallback?: string) {
      const v = raw(k) || (fallback ?? '');
      if (!options.includes(v)) throw new Notice(`${label} 항목을 골라 주세요.`);
      return v;
    },
    num(k: string, label: string, int = true) {
      const v = raw(k).replace(/,/g, '');
      if (!v) return null;
      const n = Number(v);
      if (!Number.isFinite(n) || n < 0 || n > 1e8 || (int && !Number.isInteger(n))) throw new Notice(`${label} 칸에는 숫자만 적어 주세요.`);
      return n;
    },
    flag: (k: string) => raw(k) === 'on',
    region() {
      const [sido, sigungu, dong] = [raw('sido'), raw('sigungu'), raw('dong')];
      if (!Object.hasOwn(REGIONS, sido) || !Object.hasOwn(REGIONS[sido], sigungu) || !REGIONS[sido][sigungu].includes(dong)) throw new Notice('지역을 시·도, 시·군·구, 읍·면·동까지 골라 주세요.');
      return { sido, sigungu, dong };
    },
  };
}
export async function attempt(fn: () => Promise<Result>): Promise<Result> {
  try { return await fn(); } catch (e) {
    if (e instanceof Notice || e instanceof LoginRequired) return { error: e.message };
    console.error(e);
    return { error: '저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.' };
  }
}
