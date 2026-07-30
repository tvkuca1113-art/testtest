import type { Metadata } from 'next'
import Link from 'next/link'
import { ContactForm } from '@/components/contact/ContactForm'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { CardGrid, DefinitionList, LinkCard, Note } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { LinkButton } from '@/components/ui/Button'
import { bhsPage } from '@/content/bhs'
import { confirmations, isConfirmed, practice, showReviewMarkers } from '@/content/site'
import { buildMetadata } from '@/lib/seo'
import styles from './bhs.module.css'

/**
 * BHS-Landingpage.
 *
 * Veröffentlichung nur nach Bestätigung der Beratungssprachen
 * (`languagesBhs`) und der Seitenfreigabe (`bhsPagePublished`). Bis dahin
 * `noindex`, nicht in der Sitemap, nicht in der Navigation verlinkt.
 *
 * Sprachauszeichnung: Der gesamte Inhalt liegt in einem Container mit
 * `lang="bs"` (WCAG 2.2, 3.1.2 „Sprache von Teilen“). Wenn später eine
 * vollständige mehrsprachige Auslieferung eingeführt wird, sollte die Route in
 * eine eigene Root-Layout-Gruppe mit `<html lang="bs">` wandern — siehe
 * docs/18-cms-migration.md.
 */
export const metadata: Metadata = buildMetadata(
  {
    ...bhsPage.seo,
    index: isConfirmed('bhsPagePublished') && isConfirmed('languagesBhs'),
  },
  '/bhs',
  { locale: 'bs_BA' },
)

export default function Page() {
  const services = bhsPage.services.items.filter((item) =>
    'requires' in item && item.requires ? confirmations[item.requires] : true,
  )

  const unpublished = !isConfirmed('bhsPagePublished') || !isConfirmed('languagesBhs')

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'BHS', href: '/bhs' },
        ]}
      />

      {showReviewMarkers() && unpublished ? (
        <div className="container" style={{ paddingTop: 'var(--space-l)' }}>
          <Note title="Nicht veröffentlicht">
            Diese Seite steht auf <code>noindex</code> und ist nicht verlinkt. Freigabe erfordert:
            bestätigte Beratungssprachen sowie eine muttersprachliche fachliche Durchsicht der
            Terminologie.
          </Note>
        </div>
      ) : null}

      <div lang={bhsPage.locale}>
        {/* Hero */}
        <section className={styles.hero} aria-labelledby="bhs-titel">
          <div className={`container ${styles.heroInner}`}>
            <div>
              <span className={styles.eyebrow}>{bhsPage.hero.eyebrow}</span>
              <h1 id="bhs-titel" className={styles.title}>
                {bhsPage.hero.h1.map((line, index) => (
                  <span key={line} style={{ display: 'block' }}>
                    {line}
                    {index < bhsPage.hero.h1.length - 1 ? ' ' : null}
                  </span>
                ))}
              </h1>
              <p className={styles.lead}>{bhsPage.hero.lead}</p>
              <p className={styles.supporting}>{bhsPage.hero.supporting}</p>

              <div className={styles.actions}>
                <LinkButton href={bhsPage.hero.primaryCta.href} variant="primary">
                  {bhsPage.hero.primaryCta.label}
                </LinkButton>
                <LinkButton href={bhsPage.hero.secondaryCta.href} variant="secondary">
                  {bhsPage.hero.secondaryCta.label}
                </LinkButton>
              </div>

              <div className={styles.credential}>
                <span className={styles.credentialLine} lang="de">
                  {bhsPage.hero.credentialLine}
                </span>
                <span className={styles.credentialNote}>{bhsPage.hero.credentialNote}</span>
                {isConfirmed('languagesBhs') ? (
                  <span className={styles.languageNote}>{bhsPage.languageNote.confirmed}</span>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* Usluge */}
        <Section id={bhsPage.services.id} surface="paper" labelledBy="usluge-titel">
          <SectionHeading id="usluge-titel" title={bhsPage.services.heading} stacked />
          <CardGrid columns="two">
            {services.map((item) => (
              <LinkCard
                key={item.href}
                href={item.href}
                title={item.title}
                text={item.text}
                meta={item.hrefLabel}
                serif
              />
            ))}
          </CardGrid>
        </Section>

        {/* Filozofija */}
        <Section surface="linen" labelledBy="filozofija-titel">
          <SectionHeading
            id="filozofija-titel"
            title={bhsPage.philosophy.heading}
            intro={bhsPage.philosophy.body}
          />
        </Section>

        {/* Pojmovnik */}
        <Section surface="paper" labelledBy="pojmovnik-titel">
          <SectionHeading
            id="pojmovnik-titel"
            title={bhsPage.glossary.heading}
            intro={bhsPage.glossary.intro}
          />
          <DefinitionList
            items={bhsPage.glossary.items.map((item) => ({
              label: item.term,
              text: item.text,
            }))}
          />
        </Section>

        {/* Obrazac */}
        <Section id={bhsPage.form.id} surface="linen" labelledBy="upit-titel">
          <SectionHeading
            id="upit-titel"
            title={bhsPage.form.heading}
            intro={bhsPage.form.intro}
            stacked
          />
          <div className={styles.formNote}>
            <Note title="Važno">{bhsPage.form.confidentiality}</Note>
          </div>
          <ContactForm
            lang="bs"
            heading={bhsPage.form.heading}
            intro={bhsPage.form.intro}
            labels={bhsPage.form.labels}
            privacyLabel={bhsPage.form.privacyLabel}
            confidentiality={bhsPage.form.confidentiality}
          />
          <p className={styles.privacyNote}>
            {bhsPage.form.privacyNote}{' '}
            <Link href="/datenschutz" lang="de">
              Datenschutzerklärung
            </Link>
          </p>
        </Section>

        {/* Kontakt */}
        <Section surface="teal" labelledBy="kontakt-titel">
          <SectionHeading id="kontakt-titel" title={bhsPage.contact.heading} stacked />
          <div className={styles.contactGrid}>
            <div>
              <p className={styles.contactLabel}>{bhsPage.contact.addressLabel}</p>
              <address className={styles.contactAddress}>
                <span lang="de">{practice.legalName}</span>
                <br />
                {practice.address.street}
                <br />
                {practice.address.postalCode} {practice.address.city}
              </address>
              <p>
                <a href={`tel:${practice.phone.e164}`} className={styles.contactLink}>
                  {practice.phone.display}
                </a>
                <br />
                <a href={`mailto:${practice.email.general}`} className={styles.contactLink}>
                  {practice.email.general}
                </a>
              </p>
            </div>
            <div>
              <p className={styles.contactLabel}>{bhsPage.contact.hoursLabel}</p>
              {practice.openingHours.map((entry) => (
                <p key={entry.days} className={styles.hoursRow}>
                  <span lang="de">{entry.days}</span>
                  <span>{entry.time}</span>
                </p>
              ))}
              <p className={styles.hoursNote}>{bhsPage.contact.note}</p>
            </div>
          </div>
          <p className={styles.legalNote}>{bhsPage.legalNote}</p>
        </Section>
      </div>
    </>
  )
}
