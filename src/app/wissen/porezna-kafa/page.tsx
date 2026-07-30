import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { EmptyState, Note } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { isConfirmed } from '@/content/site'
import { articles, poreznaKafaIndex } from '@/content/wissen'
import { CardGrid, LinkCard } from '@/components/ui/Card'
import { buildMetadata } from '@/lib/seo'

/**
 * „Porezna kafa“.
 *
 * Bis Name, Sprache und fachliche Durchsicht bestätigt sind: noindex, nicht in
 * der Sitemap, nicht in der Navigation. Die Route existiert, damit sie geprüft
 * werden kann.
 */
export const metadata: Metadata = buildMetadata(
  { ...poreznaKafaIndex.seo, index: isConfirmed('poreznaKafa') && poreznaKafaIndex.seo.index },
  '/wissen/porezna-kafa',
  { locale: 'bs_BA' },
)

export default function Page() {
  const published = articles.filter((article) => article.format === 'porezna-kafa')

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Wissen', href: '/wissen' },
          { label: 'Porezna kafa', href: '/wissen/porezna-kafa' },
        ]}
      />

      <Section surface="paper" labelledBy="pk-titel" tight>
        <div lang="bs">
          <SectionHeading
            id="pk-titel"
            eyebrow={poreznaKafaIndex.eyebrow}
            title={poreznaKafaIndex.h1}
            intro={poreznaKafaIndex.lead}
            level={1}
          />
        </div>

        {published.length === 0 ? (
          <EmptyState
            heading="Još nema objavljenih tekstova."
            body="Format se priprema. Sadržaj će biti objavljen nakon stručne provjere."
          />
        ) : (
          <CardGrid columns="two">
            {published.map((article) => (
              <LinkCard
                key={article.slug}
                href={`/wissen/porezna-kafa/${article.slug}`}
                title={article.title}
                text={article.summary}
                serif
                headingLevel={2}
              />
            ))}
          </CardGrid>
        )}

        <div style={{ marginTop: 'var(--space-2xl)' }}>
          <Note title="Redaktioneller Status">{poreznaKafaIndex.note}</Note>
        </div>
      </Section>
    </>
  )
}
