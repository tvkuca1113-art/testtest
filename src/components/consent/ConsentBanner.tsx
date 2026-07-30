'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { analyticsConfigured, writeConsent } from '@/lib/consent'
import { useConsentDecided } from '@/lib/use-consent'
import styles from './Consent.module.css'

/**
 * Einwilligungshinweis.
 *
 * Wird nur ausgeliefert, wenn tatsächlich etwas einwilligungsbedürftig ist,
 * also wenn eine Reichweitenmessung konfiguriert wurde. Ohne Konfiguration
 * gibt es kein Banner — und es wird auch nichts geladen.
 *
 * Der bisherige Zustand wird über useSyncExternalStore gelesen (siehe
 * lib/use-consent.ts) und nicht über einen Effekt mit setState.
 */
export function ConsentBanner() {
  const decided = useConsentDecided()
  const [dismissed, setDismissed] = useState(false)

  if (!analyticsConfigured()) return null
  if (decided || dismissed) return null

  const decide = (statistics: boolean) => {
    writeConsent(statistics)
    setDismissed(true)
  }

  return (
    /* Kein modaler Dialog: Der Seiteninhalt bleibt bedienbar, weil ohne
       Entscheidung ohnehin nichts nachgeladen wird. */
    <div className={styles.banner} role="region" aria-labelledby="consent-titel">
      <h2 id="consent-titel" className={styles.title}>
        Reichweitenmessung
      </h2>
      <p className={styles.text}>
        Diese Website lädt keine Inhalte von Drittanbietern und setzt keine Werbe-Cookies. Nur für
        eine anonyme Reichweitenmessung wird Ihre Einwilligung benötigt. Ohne Einwilligung wird das
        entsprechende Skript nicht geladen.
      </p>
      <div className={styles.actions}>
        <Button variant="primary" onClick={() => decide(true)}>
          Einwilligen
        </Button>
        <Button variant="secondary" onClick={() => decide(false)}>
          Nur notwendige
        </Button>
        <Link href="/cookie-einstellungen" className={styles.text} style={{ margin: 0 }}>
          Einstellungen
        </Link>
      </div>
    </div>
  )
}
