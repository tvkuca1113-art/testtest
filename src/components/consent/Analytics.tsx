'use client'

import { useEffect } from 'react'
import { analyticsConfigured } from '@/lib/consent'
import { useConsent } from '@/lib/use-consent'

/**
 * Lädt das Analyseskript ausschließlich nach erteilter Einwilligung.
 *
 * Bewusst nicht über next/script eingebunden: Das Skript darf erst existieren,
 * wenn eine Einwilligung vorliegt. Deshalb wird das <script>-Element erst dann
 * erzeugt und beim Widerruf wieder entfernt.
 *
 * Erwartet wird eine selbst gehostete, datenschutzfreundliche Instanz
 * (z. B. Plausible Community Edition oder Umami). Google-Dienste werden nicht
 * unterstützt.
 */
export function Analytics() {
  const consent = useConsent()
  const allowed = analyticsConfigured() && consent.statistics

  useEffect(() => {
    const src = process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT_URL
    const siteId = process.env.NEXT_PUBLIC_ANALYTICS_SITE_ID
    if (!allowed || !src || !siteId) return

    const existing = document.querySelector<HTMLScriptElement>('script[data-kjh-analytics]')
    if (existing) return

    const script = document.createElement('script')
    script.src = src
    script.defer = true
    script.setAttribute('data-kjh-analytics', 'true')
    // Beide gängigen Attributnamen setzen, damit Plausible und Umami
    // ohne Codeänderung funktionieren.
    script.setAttribute('data-domain', siteId)
    script.setAttribute('data-website-id', siteId)
    document.head.appendChild(script)

    return () => {
      script.remove()
    }
  }, [allowed])

  return null
}
