import { shrink } from './shrink';
/** 관리자용 사진 올리기. 보내기 전에 줄이고, 서버에서 다시 한 번 줄이면서 위치 정보를 지운다.
    지도(map)는 글자가 흐려지지 않도록 보낼 수 있는 크기면 원본 그대로 보내고 서버에서만 줄인다 */
export async function uploadPhoto(f: File, map = false): Promise<string> {
  const body = map && f.size < 3_500_000 && /^image\/(png|jpeg|webp)$/.test(f.type) ? f : await shrink(f, 1800, map ? 0.95 : 0.85);
  const r = await fetch(`/api/admin/photos${map ? '?map' : ''}`, { method: 'POST', body, headers: { 'Content-Type': body.type } });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error ?? '사진을 올리지 못했습니다.');
  return j.id;
}
