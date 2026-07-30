'use client'

import { useSyncExternalStore } from 'react'

/**
 * Liest einen Parameter aus der Adresszeile.
 *
 * Warum nicht `useSearchParams` von Next.js: Dessen Verwendung würde die Seite
 * aus der statischen Auslieferung nehmen. Warum kein Effekt mit setState:
 * Das erzeugt eine zusätzliche Renderrunde. `useSyncExternalStore` ist der
 * vorgesehene Weg, um einen Wert von außerhalb von React zu lesen — der
 * Server-Schnappschuss ist leer, der Client-Schnappschuss der echte Wert.
 */

function subscribe(onChange: () => void): () => void {
  window.addEventListener('popstate', onChange)
  return () => window.removeEventListener('popstate', onChange)
}

export function useQueryParam(name: string): string {
  return useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name) ?? '',
    () => '',
  )
}
