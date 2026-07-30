import type { Metadata } from 'next'
import { absoluteUrl, practice, siteUrl } from '@/content/site'
import type { SeoMeta } from '@/content/types'

const SITE_NAME = 'Kanzlei Jasmina Hodzic'

/**
 * Erzeugt die Next.js-Metadaten aus einer redaktionellen SEO-Definition.
 * Jede Seite liefert genau eine Definition — damit sind Titel, Description,
 * Canonical und Indexierungsentscheidung an einer Stelle geführt und können
 * nicht auseinanderlaufen.
 */
export function buildMetadata(
  seo: SeoMeta,
  path: string,
  options: { locale?: 'de_DE' | 'bs_BA'; images?: boolean } = {},
): Metadata {
  const canonical = absoluteUrl(path)
  const locale = options.locale ?? 'de_DE'

  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical },
    robots: seo.index
      ? { index: true, follow: true, googleBot: { index: true, follow: true } }
      : { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale,
      url: canonical,
      title: seo.ogTitle ?? seo.title,
      description: seo.ogDescription ?? seo.description,
    },
    twitter: {
      card: 'summary_large_image',
      title: seo.ogTitle ?? seo.title,
      description: seo.ogDescription ?? seo.description,
    },
  }
}

export function rootMetadata(): Metadata {
  return {
    metadataBase: new URL(siteUrl()),
    applicationName: SITE_NAME,
    authors: [{ name: practice.personName }],
    creator: practice.personName,
    publisher: practice.legalName,
    formatDetection: { telephone: false, address: false, email: false },
    // Kein 'google-site-verification' im Code: Verifizierung erfolgt per DNS
    // oder Datei, damit keine Kennungen im Repository liegen.
    icons: {
      icon: [{ url: '/icon.svg', type: 'image/svg+xml' }],
      apple: [{ url: '/apple-icon.png', sizes: '180x180' }],
    },
    other: {
      // Hinweis für Suchmaschinen auf die inhaltliche Zuständigkeit.
      'geo.region': 'DE-BY',
      'geo.placename': practice.address.city,
    },
  }
}
