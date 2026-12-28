'use client';
import { useState } from 'react';
import { uploadPhoto } from './upload';
/** 첫 화면 메인 사진 고르기. 저장하기를 눌러야 홈페이지에 바뀐다 */
export function HeroPhoto({ value }: { value: string }) {
  const [id, setId] = useState(value); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  async function pick(f: File) { setBusy(true); setMsg(''); try { setId(await uploadPhoto(f)); } catch (e) { setMsg((e as Error).message); } setBusy(false); }
  return <div className="field"><span>메인 사진 <small>가로로 넓은 사진이 잘 어울립니다</small></span><input type="hidden" name="hero_photo" value={id} />
    <img className="hero-pic" src={id ? `/photo/${id}` : '/main-photo.webp'} alt="지금 고른 메인 사진" />
    <div className="acts-row"><label className="btn file">{busy ? '사진을 올리는 중…' : '사진 바꾸기'}<input type="file" accept="image/*" disabled={busy} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) pick(f); }} /></label>{id && <button type="button" className="btn" onClick={() => setId('')}>기본 사진으로</button>}</div>
    {id !== value && <p className="tip">아래 "저장하기"를 눌러야 홈페이지에 바뀝니다.</p>}{msg && <p className="error" role="alert">{msg}</p>}</div>;
}
