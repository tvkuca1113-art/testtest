import type { ReactNode } from 'react';
import Link from 'next/link';
import { bs } from '@/i18n';

export function AuthShell({
  title,
  children,
  footer,
}: {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-10">
      <div className="mb-6 text-center">
        <p className="text-xl font-semibold text-ink-900">{bs.appName}</p>
        <p className="mt-1 text-sm text-ink-500">{bs.tagline}</p>
      </div>
      <div className="rounded-lg border border-ink-200 bg-white p-6 shadow-xs">
        <h1 className="mb-4 text-lg font-semibold text-ink-900">{title}</h1>
        {children}
      </div>
      <p className="mt-4 text-center text-sm text-ink-500">{footer}</p>
      <p className="mt-6 text-center text-xs text-ink-400">
        <Link href="/privatnost" className="hover:underline">
          Obavijest o privatnosti
        </Link>
      </p>
    </main>
  );
}
