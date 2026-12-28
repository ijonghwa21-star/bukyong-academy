import type { Metadata } from 'next';
import { PolicyText } from '@/components/policy-text';
import { getPrivacy, getSettings } from '@/lib/data';
export const metadata: Metadata = { title: '개인정보처리방침', description: '손님의 개인정보를 어떤 목적으로 받고, 얼마나 보관하고, 어떻게 삭제하는지 안내합니다.' };
/** 기본 글은 lib/page-text.ts 에 있고, 관리자 화면에서 고친 글이 있으면 그 글을 보여 준다 */
export default async function Privacy() {
  const [s, text] = await Promise.all([getSettings(), getPrivacy()]);
  return <article className="wrap narrow policy"><h1>개인정보처리방침</h1><PolicyText text={text} s={s} /></article>;
}
