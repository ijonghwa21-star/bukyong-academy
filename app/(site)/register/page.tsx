import type { Metadata } from 'next';
import { submitSale } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Area, Consent, Field, Pick, Trap } from '@/components/fields';
import { PhotoInput } from '@/components/photo-input';
import { RegionSelect } from '@/components/region-select';
import { Lines } from '@/components/lines';
import { getPage, getSettings } from '@/lib/data';
import { CATEGORIES, DEALS, MAX_SUBMISSION_PHOTOS } from '@/lib/options';
export const metadata: Metadata = { title: '매물 등록', description: '학원, 교습소, 상가를 내놓으실 때 적어 주세요. 접수한 내용은 중개사만 봅니다.' };
export default async function Register() {
  const [s, t] = await Promise.all([getSettings(), getPage()]);
  return <section className="wrap narrow"><h1>매물 등록</h1><p className="lead"><Lines text={t.register_lead} /></p>
    <ActionForm action={submitSale} submit="매물 접수하기">
      <h2>의뢰하시는 분</h2><div className="g three"><Field label="이름" name="name" required autoComplete="name" /><Field label="연락처" name="phone" type="tel" required autoComplete="tel" /><Field label="학원명" name="academy_name" /></div>
      <label className="ck strong"><input type="checkbox" name="secret" /> <span>비밀매물로 신청합니다 <small>홈페이지에 올리지 않고 조용히 진행합니다</small></span></label>
      <h2>매물</h2><div className="g three"><Pick label="종류" name="category" options={CATEGORIES} value="학원" /><Pick label="과목" name="subject" options={s.subjects} empty="해당 없음" /><Pick label="거래 형태" name="deal" options={DEALS} value="임대" /></div>
      <RegionSelect /><Field label="상세 주소" name="detail_address" hint="중개사만 봅니다" placeholder="건물명, 층, 호수" />
      <div className="g three"><Field label="면적" name="area" placeholder="예: 30평" /><Field label="해당 층" name="floor" placeholder="예: 3층" /><Field label="총 층수" name="total_floors" placeholder="예: 7층" />
        <Field label="보증금" name="deposit" placeholder="예: 3천만원" /><Field label="월세" name="rent" placeholder="예: 150만원, 부가세 별도" /><Field label="권리금" name="premium" placeholder="예: 2천만원, 상담" />
        <Field label="현원" name="students" placeholder="예: 45명" /><Field label="월매출" name="revenue" /><Field label="월순익" name="profit" /></div>
      <div className="field"><span>사진 <small>{MAX_SUBMISSION_PHOTOS}장까지</small></span><PhotoInput name="photos" max={MAX_SUBMISSION_PHOTOS} /></div>
      <Area label="매물 설명" name="description" rows={8} maxLength={5000} placeholder="입지, 시설, 강의실 수, 차량 운행, 내놓는 이유 등을 적어 주세요" /><Trap /><Consent items="이름, 연락처, 학원명, 매물 주소와 내용, 사진" />
    </ActionForm></section>;
}
