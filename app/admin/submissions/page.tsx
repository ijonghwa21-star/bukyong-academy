import { redirect } from 'next/navigation';
/** 접수 목록은 받은함으로 합쳤다 */
export default function Page() { redirect('/admin/inbox'); }
