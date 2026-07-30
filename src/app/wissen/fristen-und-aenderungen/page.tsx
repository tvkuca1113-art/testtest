import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { LinkButton } from '@/components/ui/Button'
import { CheckList, DefinitionList, EmptyState } from '@/components/ui/Card'
import { Section, SectionFooter, SectionHeading } from '@/components/ui/Section'
import { fristenPage } from '@/content/wissen'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(fristenPage.seo, '/wissen/fristen-und-aenderungen')

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Wissen', href: '/wissen' },
          { label: 'Fristen und Änderungen', href: '/wissen/fristen-und-aenderungen' },
        ]}
      />

      <Section surface="paper" labelledBy="fristen-titel" tight>
        <SectionHeading
          id="fristen-titel"
          eyebrow={fristenPage.eyebrow}
          title={fristenPage.h1.split('\n')}
          intro={fristenPage.lead}
          level={1}
        />
      </Section>

      <Section surface="linen" labelledBy="kriterien-titel">
        <SectionHeading id="kriterien-titel" title={fristenPage.criteriaHeading} stacked />
        <DefinitionList items={fristenPage.criteria} />
      </Section>

      <Section surface="paper" labelledBy="praxis-titel">
        <SectionHeading id="praxis-titel" title={fristenPage.practiceHeading} stacked />
        <CheckList items={fristenPage.practice} />
      </Section>

      <Section surface="linen" labelledBy="termine-titel">
        <SectionHeading id="termine-titel" title={fristenPage.listHeading} stacked />
        {fristenPage.entries.length === 0 ? (
          <EmptyState
            heading={fristenPage.emptyState.heading}
            body={fristenPage.emptyState.body}
          />
        ) : (
          <DefinitionList
            items={fristenPage.entries.map((entry) => ({
              label: `${entry.date} — ${entry.title}`,
              text: `${entry.text} (Betroffen: ${entry.audience})`,
            }))}
          />
        )}
        <SectionFooter>
          <LinkButton href={fristenPage.cta.href} variant="primary">
            {fristenPage.cta.label}
          </LinkButton>
        </SectionFooter>
      </Section>
    </>
  )
}
