import 'server-only';
import { redirect } from 'next/navigation';
import { isAdmin } from './auth';
/** 관리자 화면은 모두 이 확인을 먼저 거친다 */
export async function gate() { if (!(await isAdmin())) redirect('/admin'); }
export const idOf = async (params: Promise<{ id: string }>) => { const { id } = await params; return /^\d{1,9}$/.test(id) ? Number(id) : 0; };
