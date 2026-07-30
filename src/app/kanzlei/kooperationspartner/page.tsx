import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { LinkButton } from '@/components/ui/Button'
import { DefinitionList, EmptyState } from '@/components/ui/Card'
import { Section, SectionFooter, SectionHeading } from '@/components/ui/Section'
import { partnersPage } from '@/content/kanzlei'
import { isConfirmed } from '@/content/site'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(partnersPage.seo, '/kanzlei/kooperationspartner')

export default function Page() {
  const confirmed = isConfirmed('cooperationPartners')

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Kanzlei', href: '/kanzlei' },
          { label: 'Kooperationspartner', href: '/kanzlei/kooperationspartner' },
        ]}
      />

      <Section surface="paper" labelledBy="partner-titel" tight>
        <SectionHeading
          id="partner-titel"
          eyebrow={partnersPage.eyebrow}
          title={partnersPage.h1.split('\n')}
          intro={partnersPage.lead}
          level={1}
        />
      </Section>

      <Section surface="linen" labelledBy="grenzen-titel">
        <SectionHeading id="grenzen-titel" title={partnersPage.boundariesHeading} stacked />
        <DefinitionList items={partnersPage.boundaries} />
      </Section>

      <Section surface="paper" labelledBy="nennung-titel">
        <SectionHeading id="nennung-titel" title={partnersPage.pendingHeading} stacked />
        {confirmed ? (
          <div className="prose">
            <p>
              Die bestätigten Kooperationspartner werden hier ausgegeben. Pflege über{' '}
              <code>src/content/kanzlei.ts</code>.
            </p>
          </div>
        ) : (
          <EmptyState
            heading="Noch keine Partner benannt"
            body={partnersPage.pendingBody[0] as string}
          />
        )}
        <div className="prose" style={{ marginTop: 'var(--space-l)' }}>
          <p>{partnersPage.pendingBody[1]}</p>
        </div>
        <SectionFooter>
          <LinkButton href={partnersPage.cta.href} variant="primary">
            {partnersPage.cta.label}
          </LinkButton>
        </SectionFooter>
      </Section>
    </>
  )
}
