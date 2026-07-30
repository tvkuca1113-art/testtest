import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { CardGrid, LinkCard, Note } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { articles, steuerklarIndex, wissenHub } from '@/content/wissen'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(steuerklarIndex.seo, '/wissen/steuerklar')

export default function Page() {
  const list = [...articles]
    .filter((article) => article.format === 'steuerklar')
    .sort((a, b) => (a.published < b.published ? 1 : -1))

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Wissen', href: '/wissen' },
          { label: 'Steuerklar', href: '/wissen/steuerklar' },
        ]}
      />

      <Section surface="paper" labelledBy="sk-titel" tight>
        <SectionHeading
          id="sk-titel"
          eyebrow={steuerklarIndex.eyebrow}
          title={steuerklarIndex.h1}
          intro={steuerklarIndex.lead}
          level={1}
        />
        <CardGrid columns="two">
          {list.map((article) => (
            <LinkCard
              key={article.slug}
              href={`/wissen/steuerklar/${article.slug}`}
              title={article.title}
              text={article.summary}
              meta={`Geprüft am ${new Date(article.reviewed).toLocaleDateString('de-DE')}`}
              serif
              headingLevel={2}
            />
          ))}
        </CardGrid>
        <div style={{ marginTop: 'var(--space-2xl)' }}>
          <Note title="Grenzen">{wissenHub.disclaimer}</Note>
        </div>
      </Section>
    </>
  )
}
