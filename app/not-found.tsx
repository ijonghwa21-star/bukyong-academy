import Link from 'next/link';
export default function NotFound() {
  return <main className="wrap message"><h1>찾을 수 없습니다</h1><p>주소가 바뀌었거나 이미 거래되어 내려간 매물입니다.</p><Link className="btn go" href="/">매물 찾기로 가기</Link></main>;
}
