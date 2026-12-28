import type { NextConfig } from 'next';

const config: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ['pg', '@electric-sql/pglite'],
  // PGlite는 이 컴퓨터에서 시험할 때만 쓰므로 배포 파일에서 뺀다
  outputFileTracingExcludes: { '/*': ['node_modules/@electric-sql/**', '_이전자료/**', '.data/**', '.data-*/**'] },
  experimental: { serverActions: { bodySizeLimit: '4.4mb' } },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        { key: 'Content-Security-Policy', value: "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'" },
      ],
    }];
  },
  // 기존 홈페이지 주소로 들어온 손님을 새 화면으로 보낸다
  async redirects() {
    return [
      { source: '/main/main.php', destination: '/', permanent: true },
      { source: '/land/:path*', destination: '/', permanent: false },
      { source: '/qna/qna01.php', destination: '/register', permanent: true },
      { source: '/qna/qna02.php', destination: '/wanted', permanent: true },
      { source: '/customer/etc_01.php', destination: '/privacy', permanent: true },
    ];
  },
};
export default config;
