import type { Metadata } from 'next'
import { ContactForm } from '@/components/contact/ContactForm'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Note } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { kontaktPage } from '@/content/kontakt'
import { practice } from '@/content/site'
import { buildMetadata } from '@/lib/seo'
import styles from './kontakt.module.css'

export const metadata: Metadata = buildMetadata(kontaktPage.seo, '/kontakt')

/** Kartenlink ohne Einbettung: erst der Klick überträgt Daten. */
function mapsHref() {
  const query = encodeURIComponent(
    `${practice.address.street}, ${practice.address.postalCode} ${practice.address.city}`,
  )
  return `https://www.openstreetmap.org/search?query=${query}`
}

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Kontakt', href: '/kontakt' },
        ]}
      />

      <Section surface="paper" labelledBy="kontakt-titel" tight>
        <SectionHeading
          id="kontakt-titel"
          eyebrow={kontaktPage.eyebrow}
          title={kontaktPage.h1}
          intro={kontaktPage.lead}
          level={1}
          wide
        />

        <div className={styles.grid}>
          <div>
            <ContactForm />
          </div>

          <aside className={styles.aside} aria-labelledby="direkt-titel">
            <h2 id="direkt-titel" className={styles.asideTitle}>
              {kontaktPage.directContact.heading}
            </h2>

            <dl className={styles.details}>
              <dt>{kontaktPage.directContact.phoneLabel}</dt>
              <dd>
                <a href={`tel:${practice.phone.e164}`}>{practice.phone.display}</a>
              </dd>

              <dt>{kontaktPage.directContact.emailLabelGeneral}</dt>
              <dd>
                <a href={`mailto:${practice.email.general}`}>{practice.email.general}</a>
              </dd>

              <dt>{kontaktPage.directContact.emailLabelPrivate}</dt>
              <dd>
                <a href={`mailto:${practice.email.privateIncomeTax}`}>
                  {practice.email.privateIncomeTax}
                </a>
              </dd>

              <dt>{kontaktPage.directContact.addressLabel}</dt>
              <dd>
                <address className={styles.address}>
                  {practice.legalName}
                  <br />
                  {practice.address.street}
                  <br />
                  {practice.address.postalCode} {practice.address.city}
                </address>
              </dd>

              <dt>{kontaktPage.directContact.hoursLabel}</dt>
              <dd>
                {practice.openingHours.map((entry) => (
                  <span key={entry.days} className={styles.hoursRow}>
                    <span>{entry.days}</span>
                    <span>{entry.time}</span>
                  </span>
                ))}
                <span className={styles.hoursNote}>{practice.openingHoursNote}</span>
              </dd>
            </dl>

            <div className={styles.anfahrt}>
              <h3 className={styles.anfahrtTitle}>{kontaktPage.anfahrt.heading}</h3>
              <p className={styles.anfahrtText}>{kontaktPage.anfahrt.body}</p>
              <p className={styles.anfahrtNote}>{kontaktPage.anfahrt.mapNote}</p>
              <a
                href={mapsHref()}
                className={styles.mapLink}
                rel="noopener noreferrer"
                target="_blank"
              >
                {kontaktPage.anfahrt.mapLinkLabel}
              </a>
            </div>

            <div className={styles.asideNote}>
              <Note title="Vertrauliche Unterlagen">{kontaktPage.confidentiality}</Note>
            </div>
          </aside>
        </div>
      </Section>
    </>
  )
}
