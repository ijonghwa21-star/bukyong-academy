'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="wrap message"><h1>화면을 불러오지 못했습니다</h1><p>잠시 뒤 다시 시도해 주세요. 계속 이러면 전화로 문의해 주세요.</p><button className="btn go" onClick={reset}>다시 시도</button></main>;
}
