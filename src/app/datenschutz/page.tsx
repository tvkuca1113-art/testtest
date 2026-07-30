import type { Metadata } from 'next'
import Link from 'next/link'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { CheckList, Note } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { datenschutz } from '@/content/legal'
import { buildMetadata } from '@/lib/seo'
import styles from '../legal.module.css'

export const metadata: Metadata = buildMetadata(datenschutz.seo, '/datenschutz')

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Datenschutz', href: '/datenschutz' },
        ]}
      />

      <Section surface="paper" labelledBy="ds-titel" tight>
        <SectionHeading
          id="ds-titel"
          title={datenschutz.h1}
          intro={datenschutz.lead}
          level={1}
          stacked
        />

        <div className={styles.summary}>
          <p className={styles.summaryTitle}>{datenschutz.summary.heading}</p>
          <CheckList items={datenschutz.summary.items} />
        </div>

        <div className={styles.legal}>
          <section aria-labelledby="verantwortlich">
            <h2 id="verantwortlich">{datenschutz.controller.heading}</h2>
            <address className={styles.address}>
              {datenschutz.controller.lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </section>

          {datenschutz.sections.map((section, index) => (
            <section key={section.heading} aria-labelledby={`ds-${index}`}>
              <h2 id={`ds-${index}`}>{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              {'pendingNote' in section && section.pendingNote ? (
                <Note title="Vor Veröffentlichung zu ergänzen">{section.pendingNote}</Note>
              ) : null}
            </section>
          ))}

          <section aria-labelledby="einstellungen">
            <h2 id="einstellungen">Einwilligung ändern</h2>
            <p>
              Ihre Entscheidung können Sie jederzeit unter{' '}
              <Link href="/cookie-einstellungen">Cookie-Einstellungen</Link> anpassen.
            </p>
            <p className={styles.small}>{datenschutz.updated}</p>
          </section>
        </div>
      </Section>
    </>
  )
}
