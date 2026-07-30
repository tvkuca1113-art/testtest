import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { CardGrid, LinkCard, Note } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { confirmations } from '@/content/site'
import { articles, wissenHub } from '@/content/wissen'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(wissenHub.seo, '/wissen')

export default function Page() {
  const formats = wissenHub.formats.filter((format) =>
    'requires' in format && format.requires ? confirmations[format.requires] : true,
  )

  const latest = [...articles]
    .filter((article) => article.format === 'steuerklar')
    .sort((a, b) => (a.published < b.published ? 1 : -1))

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Wissen', href: '/wissen' },
        ]}
      />

      <Section surface="paper" labelledBy="wissen-titel" tight>
        <SectionHeading
          id="wissen-titel"
          eyebrow={wissenHub.eyebrow}
          title={wissenHub.h1.split('\n')}
          intro={wissenHub.lead}
          level={1}
        />
        <CardGrid columns="two">
          {formats.map((format) => (
            <LinkCard
              key={format.href}
              href={format.href}
              title={format.name}
              text={format.description}
              meta="Ansehen"
              serif
              headingLevel={2}
            />
          ))}
        </CardGrid>
      </Section>

      <Section surface="linen" labelledBy="beitraege-titel">
        <SectionHeading id="beitraege-titel" title="Neueste Beiträge" stacked />
        <CardGrid>
          {latest.map((article) => (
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
      </Section>

      <Section surface="paper" labelledBy="redaktion-titel">
        <SectionHeading
          id="redaktion-titel"
          title={wissenHub.editorialNote.heading}
          intro={wissenHub.editorialNote.body}
        />
        <Note title="Grenzen">{wissenHub.disclaimer}</Note>
      </Section>
    </>
  )
}
