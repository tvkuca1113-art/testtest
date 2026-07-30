import type { Metadata } from 'next'
import { ServiceArticle } from '@/components/service/ServiceArticle'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { Note } from '@/components/ui/Card'
import { gruendenService, isIndexable } from '@/content/services'
import { showReviewMarkers } from '@/content/site'
import { buildMetadata } from '@/lib/seo'

/**
 * Gründungsberatung.
 *
 * Solange nicht bestätigt ist, dass es sich um eine formale Leistung handelt,
 * ist die Seite auf `noindex` gesetzt, nicht in der Sitemap enthalten und
 * nicht verlinkt. Sie ist erreichbar, damit sie geprüft werden kann.
 */
export const metadata: Metadata = buildMetadata(
  { ...gruendenService.seo, index: isIndexable(gruendenService) },
  '/unternehmen-gruenden',
)

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Unternehmen gründen', href: '/unternehmen-gruenden' },
        ]}
      />
      {showReviewMarkers() && !isIndexable(gruendenService) ? (
        <div className="container" style={{ paddingTop: 'var(--space-l)' }}>
          <Note title="Nicht veröffentlicht">
            Diese Seite ist auf <code>noindex</code> gesetzt und nicht verlinkt. Sie wird
            veröffentlicht, sobald bestätigt ist, dass Gründungsberatung eine formale Leistung der
            Kanzlei ist.
          </Note>
        </div>
      ) : null}
      <ServiceArticle service={gruendenService} />
    </>
  )
}
