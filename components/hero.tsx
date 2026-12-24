import Link from 'next/link';

/** 첫 화면 메인 사진. 사진을 바꾸려면 public/main-photo.webp 파일만 바꾸면 된다 */
export function Hero() {
  return <section className="hero"><div className="wrap"><h1>학원자리{' '}<br />검색하세요</h1><p>부산·울산·경남의 학원, 교습소, 스터디카페 매물을{' '}<br /><span className="nw">읍·면·동별로</span> 보여 드립니다.</p>
    <div><a className="btn" href="#find">동네에서 매물 찾기</a><Link className="btn line" href="/register">내 학원 내놓기</Link></div></div>
    <div className="pic"><img src="/main-photo.webp" width="1448" height="1086" alt="학원과 상점이 들어선 상가 건물" fetchPriority="high" /></div></section>;
}
