type Common = { label: string; name: string; hint?: string; required?: boolean };
export const Field = ({ label, name, hint, type = 'text', wide, ...rest }: Common & { wide?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name'>) =>
  <label className={wide ? 'w' : undefined}><span>{label}{hint && <small> {hint}</small>}</span><input name={name} type={type} maxLength={type === 'text' || type === 'tel' ? 200 : undefined} {...rest} /></label>;
export const Pick = ({ label, name, options, value, empty, hint }: Common & { options: readonly string[]; value?: string; empty?: string }) =>
  <label><span>{label}{hint && <small> {hint}</small>}</span><select name={name} defaultValue={value ?? ''}>{empty !== undefined && <option value="">{empty}</option>}{(value && !options.includes(value) ? [value, ...options] : options).filter(Boolean).map((o) => <option key={o}>{o}</option>)}</select></label>;
export const Area = ({ label, name, hint, rows = 6, ...rest }: Common & { rows?: number } & Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'name'>) =>
  <label className="w"><span>{label}{hint && <small> {hint}</small>}</span><textarea name={name} rows={rows} {...rest} /></label>;
export const Consent = ({ items }: { items: string }) => <div className="consent"><p><strong>개인정보 수집·이용 안내</strong><br />수집 항목: {items}<br />이용 목적: 매물 확인과 중개 상담<br />보유 기간: 상담이 끝나면 지체 없이 삭제 (법령에 보관 의무가 있으면 그 기간까지)<br />동의하지 않을 수 있으며, 이 경우 전화로 문의해 주세요. <a href="/privacy" target="_blank">개인정보처리방침</a></p>
  <label className="ck"><input type="checkbox" name="agree" required /> 개인정보 수집·이용에 동의합니다</label></div>;
/** 자동 등록 프로그램만 채우는 숨은 칸 */
export const Trap = () => <div className="trap" aria-hidden="true"><label>홈페이지<input name="website" tabIndex={-1} autoComplete="off" /></label></div>;
