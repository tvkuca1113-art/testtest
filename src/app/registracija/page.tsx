import Link from 'next/link';
import type { Metadata } from 'next';
import { signUpAction } from '@/app/actions/auth';
import { SignUpForm } from '@/components/auth-form';
import { AuthShell } from '@/components/auth-shell';
import { Alert } from '@/components/ui';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: bs.auth.signUp };

export default function SignUpPage() {
  return (
    <AuthShell
      title={bs.auth.signUp}
      footer={
        <>
          {bs.auth.haveAccount}{' '}
          <Link href="/prijava" className="font-medium text-brand-600 hover:underline">
            {bs.auth.signIn}
          </Link>
        </>
      }
    >
      <SignUpForm action={signUpAction} />
      <Alert tone="info" className="mt-4">
        Cjenovnici koje učitate su vaši poslovni podaci. Vidite ih samo vi i korisnici koje sami dodate u
        organizaciju.{' '}
        <Link href="/privatnost" className="font-medium underline">
          Više o privatnosti
        </Link>
        .
      </Alert>
    </AuthShell>
  );
}
