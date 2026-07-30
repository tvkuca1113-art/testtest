import type { MetadataRoute } from 'next'
import { faqPage } from '@/content/faq'
import { accessibilityPage, datenschutz, impressum } from '@/content/legal'
import { leistungenPage } from '@/content/misc'
import { hubs, publishedServices } from '@/content/services'
import { absoluteUrl, confirmations } from '@/content/site'
import { articles, fristenPage, steuerklarIndex, wissenHub } from '@/content/wissen'
import { jasminaPage, kanzleiOverview, partnersPage, teamPage, valuesPage } from '@/content/kanzlei'
import { kontaktPage } from '@/content/kontakt'
import { homeSeo } from '@/content/home'

/**
 * Sitemap.
 *
 * Aufgenommen wird ausschließlich, was indexiert werden soll. Seiten, deren
 * inhaltliche Freigabe fehlt (z. B. die BHS-Seite oder die Gründungsberatung),
 * erscheinen nicht — sie sind zusätzlich auf `noindex` gesetzt. Damit können
 * Sitemap und Meta-Angaben nicht auseinanderlaufen.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date()

  const entries: MetadataRoute.Sitemap = []

  const add = (path: string, priority: number, changeFrequency: 'monthly' | 'yearly' | 'weekly') => {
    entries.push({
      url: absoluteUrl(path),
      lastModified: now,
      changeFrequency,
      priority,
    })
  }

  if (homeSeo.index) add('/', 1, 'monthly')
  if (leistungenPage.seo.index) add('/leistungen', 0.9, 'monthly')

  for (const hub of hubs) {
    if (hub.seo.index) add(`/${hub.slug}`, 0.9, 'monthly')
  }

  for (const service of publishedServices()) {
    if (service.seo.index) add(`/${service.slug}`, 0.8, 'monthly')
  }

  if (kanzleiOverview.seo.index) add('/kanzlei', 0.7, 'yearly')
  if (jasminaPage.seo.index) add('/kanzlei/jasmina-hodzic', 0.8, 'yearly')
  if (teamPage.seo.index) add('/kanzlei/team', 0.5, 'yearly')
  if (valuesPage.seo.index) add('/kanzlei/werte-und-arbeitsweise', 0.6, 'yearly')
  if (partnersPage.seo.index) add('/kanzlei/kooperationspartner', 0.5, 'yearly')

  if (wissenHub.seo.index) add('/wissen', 0.7, 'weekly')
  if (steuerklarIndex.seo.index) add('/wissen/steuerklar', 0.7, 'weekly')
  if (fristenPage.seo.index) add('/wissen/fristen-und-aenderungen', 0.6, 'monthly')
  if (faqPage.seo.index) add('/wissen/faq', 0.6, 'monthly')

  for (const article of articles) {
    const allowed = !article.requires || confirmations[article.requires]
    if (allowed && article.seo.index && article.format === 'steuerklar') {
      entries.push({
        url: absoluteUrl(`/wissen/steuerklar/${article.slug}`),
        lastModified: new Date(article.reviewed),
        changeFrequency: 'yearly',
        priority: 0.6,
      })
    }
  }

  if (kontaktPage.seo.index) add('/kontakt', 0.9, 'yearly')
  if (impressum.seo.index) add('/impressum', 0.3, 'yearly')
  if (datenschutz.seo.index) add('/datenschutz', 0.3, 'yearly')
  if (accessibilityPage.seo.index) add('/barrierefreiheit', 0.3, 'yearly')

  return entries
}
