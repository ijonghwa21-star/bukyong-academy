/** 사진을 긴 쪽 max px 의 JPG 로 줄인다. 휴대폰 사진의 촬영 위치 정보도 함께 지워진다 */
export async function shrink(file: File, max: number, quality: number): Promise<File> {
  let bmp: ImageBitmap;
  try { bmp = await createImageBitmap(file); } catch { throw new Error(`"${file.name}" 파일은 열 수 없습니다. JPG나 PNG 사진으로 바꿔 올려 주세요.`); }
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)); const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  const x = c.getContext('2d')!; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', quality));
  if (!blob) throw new Error('사진을 처리하지 못했습니다. 다시 시도해 주세요.');
  return new File([blob], 'photo.jpg', { type: 'image/jpeg' });
}
