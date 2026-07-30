'use client'

import { usePathname } from 'next/navigation'
import { globalStrings } from '@/content/misc'
import { practice } from '@/content/site'
import { LinkButton } from '@/components/ui/Button'
import styles from './MobileCta.module.css'

/** Pfade, auf denen die Leiste nicht erscheint. */
const HIDDEN_ON = ['/kontakt', '/bhs']

export function MobileCta() {
  const pathname = usePathname()
  if (HIDDEN_ON.some((path) => pathname === path || pathname.startsWith(`${path}/`))) return null

  return (
    <>
      <div className={styles.spacer} aria-hidden="true" />
      <div className={styles.bar}>
        <LinkButton href="/kontakt" variant="primary" withArrow={false} className={styles.primary}>
          {globalStrings.mobileCta}
        </LinkButton>
        <a
          href={`tel:${practice.phone.e164}`}
          className={styles.phone}
          aria-label={`Anrufen: ${practice.phone.display}`}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4.5 3h3l1.5 4-2 1.5a10 10 0 0 0 4.5 4.5L13 11l4 1.5v3a1.5 1.5 0 0 1-1.7 1.5A13.5 13.5 0 0 1 3 4.7A1.5 1.5 0 0 1 4.5 3Z" />
          </svg>
        </a>
      </div>
    </>
  )
}
