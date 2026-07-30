import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Analytics } from '@/components/consent/Analytics'
import { ConsentBanner } from '@/components/consent/ConsentBanner'
import { Footer } from '@/components/layout/Footer'
import { Header } from '@/components/layout/Header'
import { MobileCta } from '@/components/layout/MobileCta'
import { globalStrings } from '@/content/misc'
import { fontClassName } from '@/lib/fonts'
import { jsonLd, organizationSchema, personSchema, websiteSchema } from '@/lib/schema'
import { rootMetadata } from '@/lib/seo'
import '@/styles/tokens.css'
import '@/styles/base.css'

export const metadata: Metadata = rootMetadata()

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Zoom nicht begrenzen: Nutzer müssen auf 200 % vergrößern können.
  maximumScale: 5,
  themeColor: '#FBFAF6',
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="de" className={fontClassName}>
      <head>
        {/* Organisation, Person und Website einmal global — nicht je Seite
            wiederholt, damit keine widersprüchlichen Angaben entstehen. */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(organizationSchema()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(personSchema()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd(websiteSchema()) }}
        />
      </head>
      <body>
        <a href="#inhalt" className="skip-link">
          {globalStrings.skipLink}
        </a>
        <Header />
        <main id="inhalt" style={{ display: 'flow-root' }}>
          {children}
        </main>
        <Footer />
        <MobileCta />
        <ConsentBanner />
        <Analytics />
      </body>
    </html>
  )
}
