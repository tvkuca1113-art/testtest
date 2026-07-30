import { absoluteUrl, confirmations, practice } from '@/content/site'
import type { Article, ServicePage } from '@/content/types'

/**
 * JSON-LD.
 *
 * Grundsatz: Es wird nur ausgezeichnet, was auf der Seite auch sichtbar ist
 * und belegt werden kann. Insbesondere:
 *   - kein `aggregateRating` ohne verifizierte, live geprüfte Bewertungen
 *   - kein `review` ohne freigegebene Originalbewertung
 *   - kein `numberOfEmployees`, solange die Teamgröße unbestätigt ist
 *   - `FAQPage` nur dort, wo die Fragen auch sichtbar auf der Seite stehen
 */

const ORG_ID = absoluteUrl('/#kanzlei')
const PERSON_ID = absoluteUrl('/#jasmina-hodzic')
const WEBSITE_ID = absoluteUrl('/#website')

export function organizationSchema() {
  const sameAs = [practice.social.facebook, practice.social.instagram].filter(Boolean)

  return {
    '@context': 'https://schema.org',
    '@type': ['ProfessionalService', 'AccountingService'],
    '@id': ORG_ID,
    name: practice.displayName,
    legalName: practice.legalName,
    url: absoluteUrl('/'),
    description:
      'Steuerberatung für Unternehmen, Selbständige und Privatpersonen in München. ' +
      'Schwerpunkte: internationales Steuerrecht sowie Erbschaft- und Schenkungsteuer.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: practice.address.street,
      postalCode: practice.address.postalCode,
      addressLocality: practice.address.city,
      addressRegion: practice.address.region,
      addressCountry: practice.address.country,
    },
    telephone: practice.phone.e164,
    email: practice.email.general,
    founder: { '@id': PERSON_ID },
    employee: { '@id': PERSON_ID },
    areaServed: confirmations.nationwideAdvice
      ? { '@type': 'Country', name: 'Deutschland' }
      : { '@type': 'City', name: practice.address.city },
    availableLanguage: buildLanguages(),
    openingHoursSpecification: practice.openingHoursSpec.map((spec) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: spec.days.map((day) => `https://schema.org/${day}`),
      opens: spec.opens,
      closes: spec.closes,
    })),
    sameAs: sameAs.length > 0 ? sameAs : undefined,
  }
}

function buildLanguages() {
  const languages = [{ '@type': 'Language', name: 'Deutsch', alternateName: 'de' }]
  if (confirmations.languagesBhs) {
    languages.push({ '@type': 'Language', name: 'Bosnisch/Kroatisch/Serbisch', alternateName: 'bs' })
  }
  if (confirmations.languageEnglish) {
    languages.push({ '@type': 'Language', name: 'Englisch', alternateName: 'en' })
  }
  return languages
}

export function personSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: practice.personName,
    jobTitle: 'Steuerberaterin',
    description:
      'Steuerberaterin und Wirtschaftsjuristin mit Master of Laws und Master of Arts in Taxation.',
    url: absoluteUrl('/kanzlei/jasmina-hodzic'),
    worksFor: { '@id': ORG_ID },
    knowsAbout: [
      'Internationales Steuerrecht',
      'Doppelbesteuerungsabkommen',
      'Erbschaft- und Schenkungsteuer',
      'Umstrukturierung und Umwandlung',
      'Jahresabschluss',
      'Finanzbuchhaltung',
      'Lohnbuchhaltung',
    ],
    hasCredential: [
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'Berufsbezeichnung',
        name: 'Steuerberaterin',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'Hochschulabschluss',
        name: 'Master of Laws (LL.M.)',
      },
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'Hochschulabschluss',
        name: 'Master of Arts in Taxation',
      },
    ],
  }
}

export function websiteSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: absoluteUrl('/'),
    name: practice.displayName,
    inLanguage: 'de-DE',
    publisher: { '@id': ORG_ID },
  }
}

export function serviceSchema(service: ServicePage) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.navLabel,
    serviceType: service.eyebrow,
    description: service.seo.description,
    url: absoluteUrl(`/${service.slug}`),
    provider: { '@id': ORG_ID },
    areaServed: confirmations.nationwideAdvice
      ? { '@type': 'Country', name: 'Deutschland' }
      : { '@type': 'City', name: practice.address.city },
    audience: {
      '@type': 'Audience',
      audienceType: service.forWhom.items.slice(0, 3).join('; '),
    },
  }
}

export function breadcrumbSchema(trail: { label: string; href: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.href),
    })),
  }
}

/**
 * FAQPage nur verwenden, wenn die Fragen sichtbar auf derselben Seite stehen.
 */
export function faqSchema(entries: { q: string; a: string }[]) {
  if (entries.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entries.map((entry) => ({
      '@type': 'Question',
      name: entry.q,
      acceptedAnswer: { '@type': 'Answer', text: entry.a },
    })),
  }
}

export function articleSchema(article: Article) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.summary,
    url: absoluteUrl(`/wissen/steuerklar/${article.slug}`),
    datePublished: article.published,
    dateModified: article.reviewed,
    inLanguage: article.language === 'de' ? 'de-DE' : 'bs-BA',
    author: { '@id': PERSON_ID },
    publisher: { '@id': ORG_ID },
    isAccessibleForFree: true,
    // Kein `image`, solange keine freigegebenen Aufnahmen vorliegen.
  }
}

/** Rendert JSON-LD ohne dangerouslySetInnerHTML-Risiken durch Zeichenmaskierung. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
