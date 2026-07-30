import type { ReactNode } from 'react'
import { globalStrings } from '@/content/misc'
import { isConfirmed, showReviewMarkers, type ConfirmationKey } from '@/content/site'
import styles from './Bestaetigen.module.css'

type Props = {
  requires: ConfirmationKey
  children: ReactNode
  /** Blockdarstellung für ganze Absätze statt eines Inline-Markers. */
  block?: boolean
  /** Zusätzlicher Hinweis, was genau bestätigt werden muss. */
  hint?: string
}

/**
 * Rendert Inhalte, die von einer inhaltlichen Freigabe abhängen.
 *
 * Drei Zustände:
 *  1. Freigabe erteilt        → Inhalt wird normal ausgeliefert.
 *  2. Keine Freigabe, Marker  → Inhalt wird sichtbar als [BESTÄTIGEN]
 *     eingeschaltet (Staging)   markiert, damit die Kanzlei genau sieht,
 *                               welcher Wortlaut zur Freigabe ansteht.
 *  3. Keine Freigabe          → Es wird nichts gerendert. Keine Platzhalter,
 *     (Produktion)              keine abgeschwächte Formulierung.
 */
export function Bestaetigen({ requires, children, block = false, hint }: Props) {
  if (isConfirmed(requires)) return <>{children}</>
  if (!showReviewMarkers()) return null

  const Wrapper = block ? 'div' : 'span'

  return (
    <Wrapper className={[styles.marker, block ? styles.block : null].filter(Boolean).join(' ')}>
      <span className={styles.tag}>[{globalStrings.reviewMarker}]</span>
      {children}
      <span className={styles.hint}>{hint ?? globalStrings.reviewMarkerExplain}</span>
    </Wrapper>
  )
}

/** Prüft, ob mindestens eine der Freigaben erteilt ist. */
export function anyConfirmed(...keys: ConfirmationKey[]): boolean {
  return keys.some((key) => isConfirmed(key))
}
