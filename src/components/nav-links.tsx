'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { bs } from '@/i18n';
import { cx } from '@/components/ui';

const ITEMS = [
  { href: '/pregled', label: bs.nav.pregled },
  { href: '/dobavljaci', label: bs.nav.dobavljaci },
  { href: '/uvoz', label: bs.nav.uvoz },
  { href: '/proizvodi', label: bs.nav.proizvodi },
  { href: '/poredjenje', label: bs.nav.poredjenje },
  { href: '/poklapanja', label: bs.nav.poklapanja },
  { href: '/promjene', label: bs.nav.promjene },
  { href: '/marze', label: bs.nav.marze },
  { href: '/narudzbenice', label: bs.nav.narudzbenice },
  { href: '/postavke', label: bs.nav.postavke },
] as const;

export function NavLinks() {
  const pathname = usePathname();

  return (
    <ul className="flex flex-wrap gap-0.5 overflow-x-auto">
      {ITEMS.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={active ? 'page' : undefined}
              className={cx(
                'inline-block border-b-2 px-3 py-2 text-sm whitespace-nowrap transition-colors',
                active
                  ? 'border-brand-600 font-medium text-brand-700'
                  : 'border-transparent text-ink-600 hover:border-ink-300 hover:text-ink-900',
              )}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
