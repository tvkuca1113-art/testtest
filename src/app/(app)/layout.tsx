import Link from 'next/link';
import { requireOrg } from '@/server/auth';
import { signOutAction } from '@/app/actions/auth';
import { NavLinks } from '@/components/nav-links';
import { bs } from '@/i18n';

/** Every route inside this group requires a session AND an organisation. */
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { org, user, role, plan } = await requireOrg();

  return (
    <div className="min-h-screen">
      <a
        href="#sadrzaj"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2 focus:shadow"
      >
        Preskoči na sadržaj
      </a>

      <header className="no-print border-b border-ink-200 bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-baseline gap-3">
            <Link href="/pregled" className="text-lg font-semibold text-ink-900">
              {bs.appName}
            </Link>
            <span className="text-sm text-ink-500">{org.name}</span>
            <span className="rounded border border-ink-200 bg-ink-50 px-1.5 py-0.5 text-xs text-ink-600">
              {plan.name}
            </span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <span className="text-ink-500">
              {user.email}
              {role === 'owner' ? ' · vlasnik' : ' · član'}
            </span>
            <form action={signOutAction}>
              <button type="submit" className="rounded px-2 py-1 text-ink-600 hover:bg-ink-100">
                {bs.common.signOut}
              </button>
            </form>
          </div>
        </div>
        <nav aria-label="Glavna navigacija" className="mx-auto max-w-[1600px] px-2">
          <NavLinks />
        </nav>
      </header>

      <main id="sadrzaj" className="mx-auto max-w-[1600px] px-4 py-6">
        {children}
      </main>

      <footer className="no-print mx-auto max-w-[1600px] px-4 py-8 text-xs text-ink-400">
        <Link href="/privatnost" className="hover:underline">
          Obavijest o privatnosti
        </Link>
        {' · '}
        <Link href="/postavke" className="hover:underline">
          {bs.settings.title}
        </Link>
      </footer>
    </div>
  );
}
