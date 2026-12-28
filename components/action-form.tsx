'use client';
import { useRouter } from 'next/navigation';
import { useState, useTransition } from 'react';
import type { Result } from '@/lib/types';

type Action = (fd: FormData) => Promise<Result>;
/** 저장 중에는 버튼을 잠그고, 문제가 생기면 적은 내용을 그대로 둔 채 이유를 알려 준다 */
export function ActionForm({ action, submit, children, className = 'form', after, wait }: { action: Action; submit: string; children: React.ReactNode; className?: string; after?: React.ReactNode; wait?: boolean }) {
  const router = useRouter(); const [busy, start] = useTransition(); const [res, setRes] = useState<Result>({});
  return <form className={className} onSubmit={(e) => {
    e.preventDefault(); const form = e.currentTarget; const fd = new FormData(form); setRes({});
    start(async () => {
      const r = await action(fd).catch((): Result => ({ error: '보내지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.' }));
      setRes(r);
      if (r.done && form.dataset.reset !== undefined) form.reset();
      if (r.go) { router.push(r.go); router.refresh(); } else if (!r.error) router.refresh();
    });
  }}>{children}
    {res.error && <p className="error" role="alert">{res.error}</p>}{res.done && <p className="ok-msg" role="status">{res.done}</p>}
    <div className="acts-row"><button className="btn go" disabled={busy || wait}>{busy ? '처리하는 중…' : submit}</button>{after}</div></form>;
}
export function ActionButton({ action, label, ask, className = 'btn' }: { action: () => Promise<Result>; label: string; ask?: string; className?: string }) {
  const router = useRouter(); const [busy, start] = useTransition(); const [error, setError] = useState('');
  return <><button type="button" className={className} disabled={busy} onClick={() => {
    if (ask && !confirm(ask)) return;
    start(async () => { const r = await action().catch((): Result => ({ error: '처리하지 못했습니다. 다시 시도해 주세요.' })); setError(r.error ?? ''); if (r.go) router.push(r.go); if (!r.error) router.refresh(); });
  }}>{label}</button>{error && <span className="error" role="alert">{error}</span>}</>;
}
