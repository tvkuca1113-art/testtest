import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { ServiceArticle } from '@/components/service/ServiceArticle'
import { getService, isIndexable, publishedServices } from '@/content/services'
import { jsonLd, serviceSchema } from '@/lib/schema'
import { buildMetadata } from '@/lib/seo'

const HUB = 'internationales-steuerrecht'
const HUB_LABEL = 'Internationales Steuerrecht'

/** Alle Unterseiten dieses Bereichs statisch vorbauen. */
export function generateStaticParams() {
  return publishedServices()
    .filter((service) => service.hub === HUB)
    .map((service) => ({ slug: service.slug.split('/')[1] as string }))
}

export const dynamicParams = false

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const service = getService(`${HUB}/${slug}`)
  if (!service) return {}
  return buildMetadata({ ...service.seo, index: isIndexable(service) }, `/${service.slug}`)
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const service = getService(`${HUB}/${slug}`)
  if (!service) notFound()

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Leistungen', href: '/leistungen' },
          { label: HUB_LABEL, href: `/${HUB}` },
          { label: service.navLabel, href: `/${service.slug}` },
        ]}
      />
      <ServiceArticle service={service} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(serviceSchema(service)) }}
      />
    </>
  )
}
