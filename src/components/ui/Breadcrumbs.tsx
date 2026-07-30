import Link from 'next/link'
import { globalStrings } from '@/content/misc'
import { breadcrumbSchema, jsonLd } from '@/lib/schema'
import styles from './Breadcrumbs.module.css'

export type Crumb = { label: string; href: string }

/**
 * Brotkrumen mit passendem BreadcrumbList-JSON-LD.
 * Der letzte Eintrag ist die aktuelle Seite und wird nicht verlinkt,
 * zusätzlich mit `aria-current="page"` gekennzeichnet.
 */
export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  if (trail.length <= 1) return null

  return (
    <div className="container">
      <nav aria-label={globalStrings.breadcrumbLabel} className={styles.nav}>
        <ol className={styles.list}>
          {trail.map((crumb, index) => {
            const isLast = index === trail.length - 1
            return (
              <li key={crumb.href} className={styles.item}>
                {isLast ? (
                  <span className={styles.current} aria-current="page">
                    {crumb.label}
                  </span>
                ) : (
                  <Link href={crumb.href} className={styles.link}>
                    {crumb.label}
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(breadcrumbSchema(trail)) }}
      />
    </div>
  )
}
