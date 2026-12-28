export const CATEGORIES = ['학원', '교습소', '음악·미술·체육관', '스터디카페·독서실', '상가', '프랜차이즈', '사무실', '상가매매', '아파트', '주택'] as const;
export const DEFAULT_SUBJECTS = ['영어', '수학', '영수', '국영수', '국어·논술', '음악', '미술', '체육', '기타'];
export const DEALS = ['임대', '매매'] as const;
export const STATUSES = ['숨김', '공개', '거래완료'] as const;
export const PROGRESS = ['계약가능', '협의중', '계약진행'] as const;
export const VATS = ['', '별도', '포함', '없음'] as const;
export const PREMIUM_MODES = ['상담', '금액', '절충', '없음'] as const;
export const PHOTO_MODES = ['none', 'some', 'all'] as const;
export const SUBMISSION_STATUSES = ['새 접수', '확인 중', '매물 등록', '보류'] as const;
export const PURPOSES = ['임차·인수 희망', '매수 희망', '기타'] as const;
export const STAGES = ['신규', '상담 중', '매물 안내', '계약 진행', '계약 완료', '보류'] as const;
export const MAX_PHOTOS = 20;
export const MAP_SOURCES = ['네이버 지도', '카카오맵', '직접 그린 약도'] as const;
export const MAX_SUBMISSION_PHOTOS = 5;
export const MAX_PARTNERS = 10;
export const PARTNER_STYLES = ['글', '그림'] as const;
/** 흰 글자가 잘 읽히는 짙은 색만 둔다 */
export const PARTNER_COLORS: Record<string, string> = { 남색: '#26397f', 청록: '#0f5558', 초록: '#1f5a38', 벽돌색: '#87301a', 보라: '#4c2f7a', 먹색: '#2b2f3a' };

export type Settings = {
  site_name: string; tagline: string; office_name: string; owner: string; address: string; phone: string; mobile: string;
  registration_no: string; business_no: string; email: string; kakao_url: string; hours: string; subjects: string[];
};
export const DEFAULT_SETTINGS: Settings = {
  site_name: '부경학원상가', tagline: '부산·울산·경남 학원 매매와 임대', office_name: '스마트공인중개사 사무소', owner: '이종화',
  address: '부산 동래구 명륜로112번길 32 (수안동) 2층', phone: '051-556-7989', mobile: '010-2552-9909',
  registration_no: '26260-2019-00001', business_no: '804-08-01144', email: 'ljh4756@naver.com',
  kakao_url: 'http://pf.kakao.com/_pxaSqG', hours: '', subjects: DEFAULT_SUBJECTS,
};
