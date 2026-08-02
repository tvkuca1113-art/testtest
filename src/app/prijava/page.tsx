import { Suspense } from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { signInAction } from '@/app/actions/auth';
import { SignInForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.auth.signIn };

export default function SignInPage() {
  return (
    <AuthShell
      title={bs.auth.signIn}
      footer={
        <>
          {bs.auth.noAccount}{' '}
          <Link href="/registracija" className="font-medium text-brand-600 hover:underline">
            {bs.auth.signUp}
          </Link>
        </>
      }
    >
      {/* useSearchParams needs a Suspense boundary during static prerendering. */}
      <Suspense fallback={<p className="text-sm text-ink-500">{bs.common.loading}</p>}>
        <SignInForm action={signInAction} />
      </Suspense>
    </AuthShell>
  );
}
