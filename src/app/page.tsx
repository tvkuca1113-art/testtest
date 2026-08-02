import { redirect } from 'next/navigation';
import { getOrgContext, getSession } from '@/server/auth';

/** The root path is a router, not a landing page: this is a private tool. */
export default async function RootPage() {
  const session = await getSession();
  if (!session) redirect('/prijava');
  const context = await getOrgContext();
  redirect(context ? '/pregled' : '/dobrodosli');
}
