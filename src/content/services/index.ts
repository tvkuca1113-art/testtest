import { confirmations } from '../site'
import type { HubPage, ServicePage } from '../types'
import { internationalHub, internationalServices } from './international'
import { privatHub, privatServices } from './privatpersonen'
import { digitalService, gruendenService } from './standalone'
import { unternehmenHub, unternehmenServices } from './unternehmen'

export const hubs: HubPage[] = [unternehmenHub, privatHub, internationalHub]

/** Alle Leistungsseiten, unabhängig vom Freigabestatus. */
export const allServices: ServicePage[] = [
  ...unternehmenServices,
  ...privatServices,
  ...internationalServices,
  gruendenService,
  digitalService,
]

/** Nur Seiten, die veröffentlicht werden dürfen. */
export function publishedServices(): ServicePage[] {
  return allServices.filter((service) => !service.requires || confirmations[service.requires])
}

export function getService(slug: string): ServicePage | undefined {
  return allServices.find((service) => service.slug === slug)
}

export function getHub(slug: string): HubPage | undefined {
  return hubs.find((hub) => hub.slug === slug)
}

export function servicesForHub(hub: HubPage): ServicePage[] {
  return hub.order
    .map((slug) => getService(slug))
    .filter((service): service is ServicePage => Boolean(service))
    .filter((service) => !service.requires || confirmations[service.requires])
}

/**
 * Darf eine Seite indexiert werden? Zwei Bedingungen müssen erfüllt sein:
 * die redaktionelle Indexierungsentscheidung und die inhaltliche Freigabe.
 */
export function isIndexable(service: ServicePage): boolean {
  if (service.requires && !confirmations[service.requires]) return false
  return service.seo.index
}

/** Auflösung der Querverweise am Ende jeder Leistungsseite. */
export function relatedPages(service: ServicePage): { title: string; href: string; hint: string }[] {
  return service.related
    .map((slug) => getService(slug))
    .filter((page): page is ServicePage => Boolean(page))
    .filter((page) => !page.requires || confirmations[page.requires])
    .map((page) => ({
      title: page.navLabel,
      href: `/${page.slug}`,
      hint: page.eyebrow === page.navLabel ? page.lead.split('.')[0] + '.' : page.eyebrow,
    }))
}

export { internationalHub, privatHub, unternehmenHub, digitalService, gruendenService }
