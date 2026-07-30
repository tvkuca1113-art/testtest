import type { Metadata } from 'next'
import { ServiceArticle } from '@/components/service/ServiceArticle'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { digitalService } from '@/content/services'
import { jsonLd, serviceSchema } from '@/lib/schema'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(digitalService.seo, '/digitale-zusammenarbeit')

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Digitale Zusammenarbeit', href: '/digitale-zusammenarbeit' },
        ]}
      />
      <ServiceArticle service={digitalService} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(serviceSchema(digitalService)) }}
      />
    </>
  )
}
