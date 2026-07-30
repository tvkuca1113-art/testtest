import type { Metadata } from 'next'
import { HubView } from '@/components/service/HubView'
import { unternehmenHub } from '@/content/services'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(unternehmenHub.seo, '/unternehmen')

export default function Page() {
  return <HubView hub={unternehmenHub} />
}
