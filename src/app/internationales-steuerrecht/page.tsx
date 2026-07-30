import type { Metadata } from 'next'
import { HubView } from '@/components/service/HubView'
import { internationalHub } from '@/content/services'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(internationalHub.seo, '/internationales-steuerrecht')

export default function Page() {
  return <HubView hub={internationalHub} />
}
