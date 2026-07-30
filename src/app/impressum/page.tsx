import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { CheckList, Note } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { impressum } from '@/content/legal'
import { practice } from '@/content/site'
import { buildMetadata } from '@/lib/seo'
import styles from '../legal.module.css'

export const metadata: Metadata = buildMetadata(impressum.seo, '/impressum')

export default function Page() {
  const openFields = impressum.pending.filter((field) => field.value.length === 0)

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Impressum', href: '/impressum' },
        ]}
      />

      <Section surface="paper" labelledBy="impressum-titel" tight>
        <SectionHeading
          id="impressum-titel"
          title={impressum.h1}
          intro={impressum.lead}
          level={1}
          stacked
        />

        <div className={styles.legal}>
          <section aria-labelledby="anbieter">
            <h2 id="anbieter">{impressum.provider.heading}</h2>
            <address className={styles.address}>
              {impressum.provider.lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </section>

          <section aria-labelledby="kontakt">
            <h2 id="kontakt">{impressum.contact.heading}</h2>
            <p>
              Telefon: <a href={`tel:${practice.phone.e164}`}>{impressum.contact.phone}</a>
              <br />
              E-Mail: <a href={`mailto:${impressum.contact.email}`}>{impressum.contact.email}</a>
            </p>
            <p className={styles.small}>{impressum.contact.note}</p>
          </section>

          <section aria-labelledby="verantwortlich">
            <h2 id="verantwortlich">{impressum.responsible.heading}</h2>
            <address className={styles.address}>
              {impressum.responsible.lines.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </section>

          <section aria-labelledby="beruf">
            <h2 id="beruf">{impressum.profession.heading}</h2>
            {impressum.profession.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <CheckList items={impressum.profession.rules} />
            <p className={styles.small}>{impressum.profession.rulesNote}</p>
          </section>

          {/* Offene Pflichtangaben werden sichtbar ausgewiesen, nicht
              stillschweigend weggelassen. `npm run launch:check` meldet sie
              zusätzlich als Startblocker. */}
          {openFields.length > 0 ? (
            <section aria-labelledby="offen">
              <h2 id="offen">Noch zu ergänzende Pflichtangaben</h2>
              <Note title="Vor Veröffentlichung zu vervollständigen">
                Die folgenden berufsrechtlichen Pflichtangaben liegen noch nicht bestätigt vor und
                müssen vor dem Start eingesetzt werden:
                <ul className={styles.pendingList}>
                  {openFields.map((field) => (
                    <li key={field.key}>
                      <strong>{field.label}</strong> — {field.hint}
                    </li>
                  ))}
                </ul>
              </Note>
            </section>
          ) : null}

          <section aria-labelledby="streit">
            <h2 id="streit">{impressum.disputeResolution.heading}</h2>
            {impressum.disputeResolution.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className={styles.small}>{impressum.disputeResolution.reviewNote}</p>
          </section>

          <section aria-labelledby="haftung">
            <h2 id="haftung">{impressum.liability.heading}</h2>
            {impressum.liability.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>

          <section aria-labelledby="urheberrecht">
            <h2 id="urheberrecht">{impressum.copyright.heading}</h2>
            {impressum.copyright.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className={styles.small}>
              Lizenztexte:{' '}
              <a href="/fonts/LICENSE-source-serif-4.txt">Source Serif 4</a>,{' '}
              <a href="/fonts/LICENSE-manrope.txt">Manrope</a>
            </p>
          </section>
        </div>
      </Section>
    </>
  )
}
