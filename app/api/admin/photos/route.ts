import { isAdmin } from '@/lib/auth';
import { cleanPhotos, PhotoError, photoType, savePhoto } from '@/lib/photos';
export const dynamic = 'force-dynamic';
export async function POST(req: Request) {
  const fail = (error: string, status: number) => Response.json({ error }, { status });
  if (!req.headers.get('content-type')?.startsWith('image/')) return fail('사진 파일만 올릴 수 있습니다.', 415);
  if (!(await isAdmin())) return fail('로그인이 끝났습니다. 다시 로그인해 주세요.', 401);
  const buf = Buffer.from(await req.arrayBuffer());
  if (buf.length > 4 * 1024 * 1024) return fail('사진이 너무 큽니다.', 413);
  if (!photoType(buf)) return fail('사진 파일(JPG, PNG, WEBP)만 올릴 수 있습니다.', 400);
  try { const id = await savePhoto(buf, { map: new URL(req.url).searchParams.has('map') }); await cleanPhotos(); return Response.json({ id }, { status: 201 }); } catch (e) { if (e instanceof PhotoError) return fail(e.message, 400); console.error(e); return fail('사진을 저장하지 못했습니다. 다시 시도해 주세요.', 500); }
}
