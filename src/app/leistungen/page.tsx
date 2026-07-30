import type { Metadata } from 'next'
import { HubClosing, HubServiceList } from '@/components/service/ServiceArticle'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { LinkButton } from '@/components/ui/Button'
import { Section, SectionHeading } from '@/components/ui/Section'
import { leistungenPage } from '@/content/misc'
import { digitalService, getHub, gruendenService, servicesForHub } from '@/content/services'
import { isConfirmed } from '@/content/site'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(leistungenPage.seo, '/leistungen')

export default function Page() {
  const standalone = [digitalService, isConfirmed('companyFormationService') ? gruendenService : null]
    .filter((service): service is typeof digitalService => service !== null)
    .map((service) => ({
      slug: service.slug,
      navLabel: service.navLabel,
      lead: service.lead,
    }))

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Leistungen', href: '/leistungen' },
        ]}
      />

      <Section surface="paper" labelledBy="leistungen-titel" tight>
        <SectionHeading
          id="leistungen-titel"
          eyebrow={leistungenPage.eyebrow}
          title={leistungenPage.h1.split('\n')}
          intro={leistungenPage.lead}
          level={1}
        />
      </Section>

      {leistungenPage.groups.map((group, index) => {
        const hub = getHub(group.hub)
        if (!hub) return null
        const services = servicesForHub(hub)

        return (
          <Section
            key={group.hub}
            surface={index % 2 === 0 ? 'linen' : 'paper'}
            labelledBy={`gruppe-${group.hub}`}
          >
            <SectionHeading
              id={`gruppe-${group.hub}`}
              title={group.title}
              intro={group.text}
              stacked
            />
            <HubServiceList
              headingLevel={3}
              services={services.map((service) => ({
                slug: service.slug,
                navLabel: service.navLabel,
                lead: service.lead,
              }))}
            />
            <div style={{ marginTop: 'var(--space-xl)' }}>
              <LinkButton href={`/${hub.slug}`} variant="secondary">
                {hub.navLabel} — Bereich ansehen
              </LinkButton>
            </div>
          </Section>
        )
      })}

      <Section surface="linen" labelledBy="uebergreifend-titel">
        <SectionHeading id="uebergreifend-titel" title={leistungenPage.standaloneHeading} stacked />
        <HubServiceList headingLevel={3} services={standalone} />
      </Section>

      <HubClosing
        heading={leistungenPage.closing.heading}
        body={leistungenPage.closing.body}
        href={leistungenPage.closing.cta.href}
        label={leistungenPage.closing.cta.label}
      />
    </>
  )
}
