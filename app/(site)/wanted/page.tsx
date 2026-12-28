import type { Metadata } from 'next';
import { submitWanted } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Area, Consent, Field, Pick, Trap } from '@/components/fields';
import { Lines } from '@/components/lines';
import { getPage, getSettings } from '@/lib/data';
import { CATEGORIES, PURPOSES } from '@/lib/options';
export const metadata: Metadata = { title: '매수 등록', description: '찾으시는 학원 자리의 조건을 남겨 주시면 맞는 매물을 알려 드립니다.' };
export default async function Wanted() {
  const [s, t] = await Promise.all([getSettings(), getPage()]);
  return <section className="wrap narrow"><h1>매수 등록</h1><p className="lead"><Lines text={t.wanted_lead} /></p>
    <ActionForm action={submitWanted} submit="매수 등록하기">
      <div className="g"><Field label="이름" name="name" required autoComplete="name" /><Field label="연락처" name="phone" type="tel" required autoComplete="tel" /></div>
      <div className="g three"><Pick label="구분" name="purpose" options={PURPOSES} value={PURPOSES[0]} /><Pick label="종류" name="category" options={CATEGORIES} value="학원" /><Pick label="과목" name="subject" options={s.subjects} empty="상관없음" /></div>
      <Field label="희망 지역" name="wanted_region" required placeholder="예: 해운대구 좌동, 동래구, 양산 물금" />
      <div className="g"><Field label="가용 자금" name="budget" hint="보증금 + 권리금" placeholder="예: 7천만원" /><Field label="희망 면적" name="wanted_area" placeholder="예: 30평 이상" /></div>
      <Area label="원하시는 조건" name="message" maxLength={3000} placeholder="현원, 시설, 시기, 보고 싶은 매물번호 등" /><Trap /><Consent items="이름, 연락처, 희망 조건" />
    </ActionForm></section>;
}
