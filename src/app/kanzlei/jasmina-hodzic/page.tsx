import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { LinkButton } from '@/components/ui/Button'
import { CardGrid, DefinitionList, LinkCard, Note } from '@/components/ui/Card'
import { PullQuote } from '@/components/ui/Quote'
import { Section, SectionFooter, SectionHeading } from '@/components/ui/Section'
import { jasminaPage } from '@/content/kanzlei'
import { practice } from '@/content/site'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(jasminaPage.seo, '/kanzlei/jasmina-hodzic')

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Kanzlei', href: '/kanzlei' },
          { label: 'Jasmina Hodzic', href: '/kanzlei/jasmina-hodzic' },
        ]}
      />

      <Section surface="paper" labelledBy="jh-titel" tight>
        <SectionHeading
          id="jh-titel"
          eyebrow={jasminaPage.eyebrow}
          title={jasminaPage.h1.split('\n')}
          intro={jasminaPage.lead}
          level={1}
        />
        <div className="prose">
          {jasminaPage.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <div style={{ margin: 'var(--space-3xl) 0' }}>
          <PullQuote caption={`${practice.personName} — ${practice.credentialLine}`}>
            {jasminaPage.pullQuote}
          </PullQuote>
        </div>
        <div className="prose">
          <p>{jasminaPage.closing}</p>
        </div>
      </Section>

      <Section surface="linen" labelledBy="qualifikation-titel">
        <SectionHeading id="qualifikation-titel" title={jasminaPage.qualificationHeading} stacked />
        <DefinitionList
          items={jasminaPage.qualifications.map((item) => ({ label: item.label, text: item.text }))}
        />
      </Section>

      <Section surface="paper" labelledBy="schwerpunkte-titel">
        <SectionHeading id="schwerpunkte-titel" title={jasminaPage.focusHeading} stacked />
        <CardGrid>
          {jasminaPage.focus.map((item) => (
            <LinkCard
              key={item.href}
              href={item.href}
              title={item.label}
              text={item.text}
              meta="Zum Bereich"
              serif
            />
          ))}
        </CardGrid>
        <div style={{ marginTop: 'var(--space-xl)' }}>
          <Note title="Hinweis zur Bezeichnung">{jasminaPage.titleNote}</Note>
        </div>
        <SectionFooter>
          <LinkButton href={jasminaPage.cta.href} variant="primary">
            {jasminaPage.cta.label}
          </LinkButton>
        </SectionFooter>
      </Section>
    </>
  )
}
