import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/content/site'

/**
 * robots.txt
 *
 * Bewusst sparsam: Es werden nur Pfade ausgeschlossen, die keinen
 * Indexierungswert haben. Ein Ausschluss der entfernten Demo-URLs wäre hier
 * kontraproduktiv — sie sollen gecrawlt werden, damit die Suchmaschine den
 * 410-Status sieht und die URLs aus dem Index entfernt.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/cookie-einstellungen'],
      },
    ],
    sitemap: absoluteUrl('/sitemap.xml'),
    host: absoluteUrl('/'),
  }
}
