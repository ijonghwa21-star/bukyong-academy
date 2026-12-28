import type { MetadataRoute } from 'next';
import { getSettings } from '@/lib/data';
import { DEFAULT_SETTINGS } from '@/lib/options';
export const dynamic = 'force-dynamic';
/** 휴대폰 바탕화면에 추가했을 때의 이름과 아이콘. 이름은 관리자 화면의 설정을 따른다 */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSettings().catch(() => DEFAULT_SETTINGS); // 자료를 읽지 못해도 기본 이름으로 답한다
  return {
    id: '/', name: s.site_name, short_name: s.site_name, description: s.tagline, lang: 'ko', start_url: '/', scope: '/', display: 'standalone', background_color: '#ffffff', theme_color: '#3a57c2',
    // 그림을 바꿀 때는 파일 이름의 번호도 올려야 휴대폰에 옛 그림이 남지 않는다
    icons: [
      { src: '/app-icon-v3-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' }, { src: '/app-icon-v3-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/app-icon-v3-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
