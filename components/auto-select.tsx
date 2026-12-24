'use client';
import { useRouter } from 'next/navigation';
/** 고르면 바로 해당 주소로 이동하는 선택 칸 */
export function LinkSelect({ label, value, options }: { label: string; value: string; options: [string, string][] }) {
  const router = useRouter();
  return <select aria-label={label} value={value} onChange={(e) => router.push(e.target.value, { scroll: false })}>{options.map(([href, t]) => <option key={href} value={href}>{t}</option>)}</select>;
}
