import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Section, SectionHeading } from '@/components/ui/Section'
import { servicesForHub } from '@/content/services'
import type { HubPage } from '@/content/types'
import { HubClosing, HubServiceList } from './ServiceArticle'

/**
 * Gemeinsame Ansicht der drei Bereichsseiten (Unternehmen, Privat,
 * International). Eine Vorlage statt drei fast identischer Seiten.
 */
export function HubView({ hub }: { hub: HubPage }) {
  const services = servicesForHub(hub)

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Leistungen', href: '/leistungen' },
          { label: hub.navLabel, href: `/${hub.slug}` },
        ]}
      />

      <Section surface="paper" labelledBy="hub-titel" tight>
        <SectionHeading
          id="hub-titel"
          eyebrow={hub.eyebrow}
          title={hub.h1.split('\n')}
          intro={hub.lead}
          level={1}
        />
        <div className="prose" style={{ marginBottom: 'var(--space-3xl)' }}>
          {hub.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <HubServiceList
          services={services.map((service) => ({
            slug: service.slug,
            navLabel: service.navLabel,
            lead: service.lead,
          }))}
        />
      </Section>

      <HubClosing heading={hub.closing.heading} body={hub.closing.body} />
    </>
  )
}
