import { isAdmin } from '@/lib/auth';
import { query } from '@/lib/db';
import { readPhoto } from '@/lib/photos';
export const dynamic = 'force-dynamic';
const none = () => new Response('찾을 수 없습니다.', { status: 404, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' } });
/** 공개하기로 한 사진만 손님에게 보내고, 나머지는 로그인한 관리자에게만 보낸다 */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{32}$/.test(id)) return none();
  const [p] = await query<{ path: string; type: string; open: boolean }>(`select p.path, p.type, coalesce(l.status = '공개' and (p.is_map or l.photo_mode = 'all' or (l.photo_mode = 'some' and p.is_public)), false) or exists (select 1 from settings s where s.key = 'page' and s.value->>'hero_photo' = p.id) or exists (select 1 from partners t where t.shown and t.photo = p.id) as open from photos p left join listings l on l.id = p.listing_id where p.id = $1`, [id]);
  if (!p || (!p.open && !(await isAdmin()))) return none();
  const body = await readPhoto(p.path);
  if (!body) return none();
  return new Response(body, { headers: { 'Content-Type': p.type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': p.open ? 'public, max-age=300, s-maxage=300' : 'private, no-store' } });
}
