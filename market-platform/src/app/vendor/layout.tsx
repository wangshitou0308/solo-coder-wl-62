import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { VendorLayout } from '@/components/layout/VendorLayout';

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'VENDOR') redirect('/');

  return <VendorLayout>{children}</VendorLayout>;
}
