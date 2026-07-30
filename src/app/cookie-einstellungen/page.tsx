import type { Metadata } from 'next'
import Link from 'next/link'
import { CookieSettings } from '@/components/consent/CookieSettings'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Section, SectionHeading } from '@/components/ui/Section'
import { cookiePage } from '@/content/legal'
import { buildMetadata } from '@/lib/seo'
import styles from '../legal.module.css'

/**
 * Die Seite ist bewusst auf `noindex` gesetzt: Sie ist eine Bedienoberfläche,
 * kein Inhalt für die Suche. Erreichbar bleibt sie über Fußzeile,
 * Datenschutzerklärung und den Einwilligungshinweis.
 */
export const metadata: Metadata = buildMetadata(cookiePage.seo, '/cookie-einstellungen')

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Cookie-Einstellungen', href: '/cookie-einstellungen' },
        ]}
      />

      <Section surface="paper" labelledBy="cookie-titel" tight>
        <SectionHeading
          id="cookie-titel"
          title={cookiePage.h1}
          intro={cookiePage.lead}
          level={1}
          stacked
        />

        <CookieSettings />

        <div className={styles.legal} style={{ marginTop: 'var(--space-3xl)' }}>
          <section aria-labelledby="nicht-verwendet">
            <h2 id="nicht-verwendet">{cookiePage.notUsedHeading}</h2>
            <ul className={styles.notUsedList}>
              {cookiePage.notUsed.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className={styles.small}>
              Einzelheiten zur Verarbeitung stehen in der{' '}
              <Link href="/datenschutz">Datenschutzerklärung</Link>.
            </p>
          </section>
        </div>
      </Section>
    </>
  )
}
