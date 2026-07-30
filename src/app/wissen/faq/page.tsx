import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { LinkButton } from '@/components/ui/Button'
import { FaqList } from '@/components/ui/Faq'
import { Section, SectionFooter, SectionHeading } from '@/components/ui/Section'
import { faq, faqPage } from '@/content/faq'
import { Bestaetigen } from '@/components/ui/Bestaetigen'
import { confirmations } from '@/content/site'
import { faqSchema, jsonLd } from '@/lib/schema'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(faqPage.seo, '/wissen/faq')

export default function Page() {
  const visible = faq.filter((entry) => !entry.requires || confirmations[entry.requires])
  const pending = faq.filter((entry) => entry.requires && !confirmations[entry.requires])

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Wissen', href: '/wissen' },
          { label: 'Häufige Fragen', href: '/wissen/faq' },
        ]}
      />

      <Section surface="paper" labelledBy="faq-titel" tight>
        <SectionHeading
          id="faq-titel"
          eyebrow={faqPage.eyebrow}
          title={faqPage.h1}
          intro={faqPage.lead}
          level={1}
          wide
        />
        <FaqList
          items={visible.map((entry) => ({ q: entry.q, a: entry.a }))}
          disclaimer={faqPage.disclaimer}
          headingLevel={2}
        />

        {/* Noch nicht freigegebene Antworten: in der Produktionsansicht
            unsichtbar, auf Staging als [BESTÄTIGEN] sichtbar. */}
        {pending.map((entry) => (
          <Bestaetigen
            key={entry.q}
            requires={entry.requires as NonNullable<typeof entry.requires>}
            block
            hint="Antwort erscheint erst nach Bestätigung."
          >
            <strong>{entry.q}</strong> {entry.a}
          </Bestaetigen>
        ))}

        <SectionFooter>
          <LinkButton href="/kontakt" variant="primary">
            Frage stellen
          </LinkButton>
        </SectionFooter>
      </Section>

      {/* FAQPage-Auszeichnung nur für sichtbare Fragen. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(faqSchema(visible.map((entry) => ({ q: entry.q, a: entry.a })))),
        }}
      />
    </>
  )
}
