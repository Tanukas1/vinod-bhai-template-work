import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';

export default async function AdminRootRedirectPage() {
  const admin = await getSessionUser('admin');
  if (!admin) {
    redirect('/admin/login');
  }
  redirect('/admin/dashboard');
}
