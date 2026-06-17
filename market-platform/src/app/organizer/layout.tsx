import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { OrganizerLayout } from '@/components/layout/OrganizerLayout';

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ORGANIZER') redirect('/');

  return <OrganizerLayout>{children}</OrganizerLayout>;
}
