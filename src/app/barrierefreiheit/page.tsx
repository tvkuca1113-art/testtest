import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { CheckList } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { accessibilityPage } from '@/content/legal'
import { practice } from '@/content/site'
import { buildMetadata } from '@/lib/seo'
import styles from '../legal.module.css'

export const metadata: Metadata = buildMetadata(accessibilityPage.seo, '/barrierefreiheit')

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Barrierefreiheit', href: '/barrierefreiheit' },
        ]}
      />

      <Section surface="paper" labelledBy="bf-titel" tight>
        <SectionHeading
          id="bf-titel"
          title={accessibilityPage.h1}
          intro={accessibilityPage.lead}
          level={1}
          stacked
        />

        <div className={styles.legal}>
          <section aria-labelledby="stand">
            <h2 id="stand">{accessibilityPage.statusHeading}</h2>
            {accessibilityPage.statusBody.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>

          <section aria-labelledby="massnahmen">
            <h2 id="massnahmen">{accessibilityPage.measuresHeading}</h2>
            <CheckList items={accessibilityPage.measures} />
          </section>

          <section aria-labelledby="einschraenkungen">
            <h2 id="einschraenkungen">{accessibilityPage.limitsHeading}</h2>
            <CheckList items={accessibilityPage.limits} />
          </section>

          <section aria-labelledby="rueckmeldung">
            <h2 id="rueckmeldung">{accessibilityPage.feedbackHeading}</h2>
            <p>{accessibilityPage.feedbackBody}</p>
            <p>
              Telefon: <a href={`tel:${practice.phone.e164}`}>{practice.phone.display}</a>
              <br />
              E-Mail: <a href={`mailto:${practice.email.general}`}>{practice.email.general}</a>
            </p>
          </section>
        </div>
      </Section>
    </>
  )
}
