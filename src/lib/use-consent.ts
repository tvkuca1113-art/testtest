'use client'

import { useSyncExternalStore } from 'react'
import { defaultConsent, readConsent, type ConsentState } from './consent'

/**
 * Zugriff auf die Einwilligung als externer Speicher.
 *
 * `useSyncExternalStore` ist hier der richtige Weg (und nicht ein Effekt mit
 * setState): Die Einwilligung liegt im lokalen Speicher des Browsers, also
 * ausserhalb von React. Der Server-Schnappschuss ist bewusst „keine
 * Einwilligung“ — dadurch wird auf dem Server nie etwas gerendert, das eine
 * Einwilligung voraussetzt, und es entsteht keine Hydration-Abweichung.
 */

let cached: ConsentState | null = null
let cachedRaw: string | null = null

function subscribe(onChange: () => void): () => void {
  window.addEventListener('kjh:consent', onChange)
  // Änderungen in anderen Tabs übernehmen.
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener('kjh:consent', onChange)
    window.removeEventListener('storage', onChange)
  }
}

/**
 * Der Schnappschuss muss bei unveränderten Daten referenzgleich bleiben,
 * sonst rendert React endlos. Deshalb wird über den Rohwert zwischengespeichert.
 */
function getSnapshot(): ConsentState {
  const raw = (() => {
    try {
      return window.localStorage.getItem('kjh-consent')
    } catch {
      return null
    }
  })()

  if (raw === cachedRaw && cached !== null) return cached

  cachedRaw = raw
  cached = readConsent() ?? defaultConsent
  return cached
}

function getServerSnapshot(): ConsentState {
  return defaultConsent
}

export function useConsent(): ConsentState {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

/**
 * Wurde bereits eine Entscheidung getroffen? Solange `decidedAt` leer ist,
 * liegt keine Entscheidung vor und der Hinweis darf erscheinen.
 */
export function useConsentDecided(): boolean {
  return useConsent().decidedAt !== ''
}
