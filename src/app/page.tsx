import type { Metadata } from 'next'
import Link from 'next/link'
import { Hero } from '@/components/home/Hero'
import { Navigator } from '@/components/home/Navigator'
import { Bestaetigen } from '@/components/ui/Bestaetigen'
import { LinkButton } from '@/components/ui/Button'
import { CardGrid, InfoCard, LinkCard, Note } from '@/components/ui/Card'
import { FaqList } from '@/components/ui/Faq'
import { ProcessSteps } from '@/components/ui/Process'
import { PullQuote } from '@/components/ui/Quote'
import { Section, SectionFooter, SectionHeading } from '@/components/ui/Section'
import {
  aboutTeaser,
  finalCta,
  homeSeo,
  knowledgeSection,
  languageSection,
  philosophy,
  processSection,
  signatureServices,
  trustSection,
} from '@/content/home'
import { faq, homeFaqSection } from '@/content/faq'
import { globalStrings } from '@/content/misc'
import { practice } from '@/content/site'
import { articles } from '@/content/wissen'
import { buildMetadata } from '@/lib/seo'
import { faqSchema, jsonLd } from '@/lib/schema'
import styles from './home.module.css'

export const metadata: Metadata = buildMetadata(homeSeo, '/')

export default function HomePage() {
  const featuredFaq = faq.filter((entry) => entry.featured && !entry.requires)
  const latestArticles = [...articles]
    .sort((a, b) => (a.published < b.published ? 1 : -1))
    .slice(0, 3)

  return (
    <>
      <Hero />
      <Navigator />

      {/* Haltung */}
      <Section surface="linen" labelledBy="philosophie-titel">
        <SectionHeading
          id="philosophie-titel"
          eyebrow={philosophy.eyebrow}
          title={philosophy.h2}
          intro={philosophy.body}
        />
        <CardGrid>
          {philosophy.principles.map((principle) => (
            <InfoCard key={principle.title} title={principle.title} serif>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>{principle.text}</p>
            </InfoCard>
          ))}
        </CardGrid>
      </Section>

      {/* Schwerpunkte */}
      <Section surface="paper" labelledBy="schwerpunkte-titel">
        <SectionHeading
          id="schwerpunkte-titel"
          eyebrow={signatureServices.eyebrow}
          title={signatureServices.h2}
          stacked
        />
        <ol className={styles.focusList}>
          {signatureServices.items.map((item, index) => (
            <li key={item.link.href} className={styles.focusItem}>
              <span className={styles.focusIndex} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className={styles.focusBody}>
                <h3 className={styles.focusHeadline}>
                  {item.headline.split('\n').map((line, lineIndex, all) => (
                    <span key={line} style={{ display: 'block' }}>
                      {line}
                      {lineIndex < all.length - 1 ? ' ' : null}
                    </span>
                  ))}
                </h3>
                <p className={styles.focusCopy}>{item.copy}</p>
                <Link href={item.link.href} className={styles.focusLink}>
                  {item.link.label}
                </Link>
              </div>
            </li>
          ))}
        </ol>
        <SectionFooter>
          <LinkButton href={signatureServices.overviewCta.href} variant="secondary">
            {signatureServices.overviewCta.label}
          </LinkButton>
        </SectionFooter>
      </Section>

      {/* Die Kanzlei */}
      <Section surface="sage" labelledBy="kanzlei-titel">
        <div className={styles.aboutGrid}>
          <div>
            <SectionHeading
              id="kanzlei-titel"
              eyebrow={aboutTeaser.eyebrow}
              title={aboutTeaser.h2}
              stacked
            />
            {aboutTeaser.body.map((paragraph) => (
              <p key={paragraph} className={styles.aboutParagraph}>
                {paragraph}
              </p>
            ))}
            <p className={styles.aboutParagraph}>{aboutTeaser.secondParagraph}</p>
            <SectionFooter>
              <LinkButton href={aboutTeaser.cta.href} variant="secondary">
                {aboutTeaser.cta.label}
              </LinkButton>
            </SectionFooter>
          </div>
          <div className={styles.aboutQuote}>
            <PullQuote caption={`${practice.personName} — ${practice.credentialLine}`}>
              {aboutTeaser.pullQuote}
            </PullQuote>
          </div>
        </div>
      </Section>

      {/* Sprache — nur mit Freigabe sichtbar */}
      <Bestaetigen
        requires="languagesBhs"
        block
        hint="Abschnitt erscheint erst, wenn die Beratungssprachen bestätigt sind."
      >
        <Section surface="paper" labelledBy="sprache-titel">
          <SectionHeading
            id="sprache-titel"
            eyebrow={languageSection.eyebrow}
            title={languageSection.h2}
            intro={[languageSection.body, languageSection.confirmedStatement]}
          />
          <div className={styles.languageGrid}>
            <p className={styles.languageSecondary}>{languageSection.secondary}</p>
            <LinkButton href={languageSection.cta.href} variant="secondary">
              {languageSection.cta.label}
            </LinkButton>
          </div>
        </Section>
      </Bestaetigen>

      {/* Ablauf */}
      <Section surface="teal" labelledBy="ablauf-titel">
        <SectionHeading
          id="ablauf-titel"
          eyebrow={processSection.eyebrow}
          title={processSection.h2}
          intro={processSection.intro}
        />
        <ProcessSteps steps={processSection.steps} />
        <SectionFooter>
          <LinkButton href={processSection.cta.href} variant="invert">
            {processSection.cta.label}
          </LinkButton>
          <LinkButton href="/digitale-zusammenarbeit" variant="invertOutline" withArrow={false}>
            Digitale Zusammenarbeit
          </LinkButton>
        </SectionFooter>
      </Section>

      {/* Vertrauen — ohne erfundene Bewertungen */}
      <Section surface="paper" labelledBy="vertrauen-titel">
        <SectionHeading
          id="vertrauen-titel"
          eyebrow={trustSection.eyebrow}
          title={trustSection.h2}
          intro={trustSection.intro}
        />
        <CardGrid columns="two">
          {trustSection.evidence.map((item) => (
            <LinkCard
              key={item.href}
              href={item.href}
              title={item.title}
              text={item.text}
              meta={item.linkLabel}
            />
          ))}
        </CardGrid>
      </Section>

      {/* Wissen */}
      <Section surface="linen" labelledBy="wissen-titel">
        <SectionHeading
          id="wissen-titel"
          eyebrow={knowledgeSection.eyebrow}
          title={knowledgeSection.h2}
          intro={knowledgeSection.intro}
        />
        <CardGrid>
          {latestArticles.map((article) => (
            <LinkCard
              key={article.slug}
              href={`/wissen/steuerklar/${article.slug}`}
              title={article.title}
              text={article.summary}
              meta="Beitrag lesen"
              serif
            />
          ))}
        </CardGrid>
        <SectionFooter>
          <LinkButton href={knowledgeSection.cta.href} variant="secondary">
            {knowledgeSection.cta.label}
          </LinkButton>
        </SectionFooter>
      </Section>

      {/* Fragen */}
      <Section surface="paper" labelledBy="fragen-titel" rule>
        <SectionHeading id="fragen-titel" eyebrow={homeFaqSection.eyebrow} title={homeFaqSection.h2} stacked />
        <FaqList items={featuredFaq} disclaimer={globalStrings.legalDisclaimerShort} />
        <SectionFooter>
          <LinkButton href={homeFaqSection.cta.href} variant="secondary">
            {homeFaqSection.cta.label}
          </LinkButton>
        </SectionFooter>
      </Section>

      {/* Abschluss */}
      <Section surface="ink" labelledBy="abschluss-titel">
        <div className={styles.finalGrid}>
          <div>
            <SectionHeading
              id="abschluss-titel"
              eyebrow={finalCta.eyebrow}
              title={finalCta.h2}
              stacked
            />
            <p className={styles.finalBody}>{finalCta.body}</p>
            <div className={styles.finalActions}>
              <LinkButton href={finalCta.primaryCta.href} variant="invert">
                {finalCta.primaryCta.label}
              </LinkButton>
              <LinkButton
                href={finalCta.secondaryCta.href}
                variant="invertOutline"
                withArrow={false}
              >
                {finalCta.secondaryCta.label}
              </LinkButton>
            </div>
            <div className={styles.finalNote}>
              <Note>{finalCta.confidentiality}</Note>
            </div>
          </div>

          <div className={styles.contactBlock}>
            <p className={styles.contactName}>{practice.legalName}</p>
            <address className={styles.contactAddress}>
              {practice.address.street}
              <br />
              {practice.address.postalCode} {practice.address.city}
              <br />
              <br />
              <a href={`tel:${practice.phone.e164}`} className={styles.contactLink}>
                {practice.phone.display}
              </a>
              <br />
              <a href={`mailto:${practice.email.general}`} className={styles.contactLink}>
                {practice.email.general}
              </a>
            </address>
            <div className={styles.hours}>
              {practice.openingHours.map((entry) => (
                <p key={entry.days} className={styles.hoursRow}>
                  <span>{entry.days}</span>
                  <span>{entry.time}</span>
                </p>
              ))}
              <p className={styles.hoursNote}>{practice.openingHoursNote}</p>
            </div>
          </div>
        </div>
      </Section>

      {/* FAQPage-Auszeichnung nur für die sichtbar dargestellten Fragen. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(faqSchema(featuredFaq.map((entry) => ({ q: entry.q, a: entry.a })))),
        }}
      />
    </>
  )
}
