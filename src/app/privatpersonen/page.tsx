import type { Metadata } from 'next'
import { HubView } from '@/components/service/HubView'
import { privatHub } from '@/content/services'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(privatHub.seo, '/privatpersonen')

export default function Page() {
  return <HubView hub={privatHub} />
}
