export type PublicListing = {
  id: number; title: string; category: string; subject: string; progress: string; deal: string;
  sido: string; sigungu: string; dong: string; sale_price: number | null; deposit: number | null; rent: number | null; vat: string;
  premium_mode: string; premium: number | null; maintenance: string; students: string; profit: string; area: number | null;
  floor: string; total_floors: string; building_use: string; approved_on: string; move_in: string; parking: string; direction: string;
  description: string; photo_mode: string; featured: boolean; created_at: Date; updated_at: Date; cover: string | null;
};
export type Listing = Omit<PublicListing, 'cover'> & {
  status: string; profit_public: boolean; detail_address: string; owner_name: string; owner_phone: string; admin_memo: string;
};
export type Photo = { id: string; is_public: boolean };
export type Submission = {
  id: number; status: string; academy_name: string; name: string; phone: string; secret: boolean; deal: string; category: string; subject: string;
  sido: string; sigungu: string; dong: string; detail_address: string; area: string; floor: string; total_floors: string; deposit: string; rent: string;
  premium: string; revenue: string; profit: string; students: string; description: string; admin_memo: string; created_at: Date;
};
export type Lead = {
  id: number; source: string; name: string; phone: string; purpose: string; stage: string; category: string; subject: string; wanted_region: string;
  budget: string; wanted_area: string; next_contact: string; message: string; memo: string; created_at: Date; updated_at: Date;
};
export type Notice = { id: number; title: string; body: string; pinned: boolean; created_at: Date; updated_at: Date };
/** 서버 작업의 결과. error 가 있으면 화면에 그대로 보여 준다 */
export type Result = { error?: string; done?: string; go?: string };
