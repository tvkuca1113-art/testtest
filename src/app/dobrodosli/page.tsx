import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { createOrganizationAction } from '@/app/actions/auth';
import { OnboardingForm } from '@/components/onboarding-form';
import { AuthShell } from '@/components/auth-shell';
import { getOrgContext, requireUser } from '@/server/auth';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.onboarding.title };

export default async function OnboardingPage() {
  await requireUser();
  const existing = await getOrgContext();
  if (existing) redirect('/pregled');

  return (
    <AuthShell title={bs.onboarding.title} footer={bs.onboarding.subtitle}>
      <OnboardingForm action={createOrganizationAction} />
    </AuthShell>
  );
}
