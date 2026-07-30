import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { CardGrid, LinkCard } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { kanzleiOverview } from '@/content/kanzlei'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(kanzleiOverview.seo, '/kanzlei')

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Kanzlei', href: '/kanzlei' },
        ]}
      />

      <Section surface="paper" labelledBy="kanzlei-titel" tight>
        <SectionHeading
          id="kanzlei-titel"
          eyebrow={kanzleiOverview.eyebrow}
          title={kanzleiOverview.h1}
          intro={kanzleiOverview.lead}
          level={1}
          wide
        />
        <div className="prose">
          {kanzleiOverview.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Section>

      <Section surface="linen" labelledBy="kanzlei-bereiche">
        <SectionHeading id="kanzlei-bereiche" title="Bereiche" stacked />
        <CardGrid columns="two">
          {kanzleiOverview.sections.map((section) => (
            <LinkCard
              key={section.href}
              href={section.href}
              title={section.title}
              text={section.text}
              meta="Ansehen"
              serif
            />
          ))}
        </CardGrid>
      </Section>
    </>
  )
}
