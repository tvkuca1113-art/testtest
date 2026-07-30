/**
 * Einwilligungsverwaltung.
 *
 * Grundsatz: Vor einer Einwilligung wird nichts geladen und nichts gespeichert,
 * was nicht technisch notwendig ist. Die Entscheidung selbst wird im lokalen
 * Speicher des Browsers abgelegt — nicht in einem Cookie, das mit jeder
 * Anfrage an den Server gesendet würde.
 *
 * Zweite Besonderheit: Ist keine Reichweitenmessung konfiguriert, gibt es
 * nichts einzuwilligen. Dann erscheint auch kein Banner. Ein Einwilligungs-
 * dialog ohne Gegenstand wäre eine Belästigung ohne Zweck.
 */

export const CONSENT_STORAGE_KEY = 'kjh-consent'
export const CONSENT_VERSION = 1

export type ConsentState = {
  version: number
  /** Einwilligung in die Reichweitenmessung. */
  statistics: boolean
  /** Zeitpunkt der Entscheidung als ISO-Zeichenkette. */
  decidedAt: string
}

export const defaultConsent: ConsentState = {
  version: CONSENT_VERSION,
  statistics: false,
  decidedAt: '',
}

export function analyticsConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT_URL && process.env.NEXT_PUBLIC_ANALYTICS_SITE_ID,
  )
}

export function readConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'version' in parsed &&
      (parsed as ConsentState).version === CONSENT_VERSION
    ) {
      const value = parsed as ConsentState
      return { ...defaultConsent, ...value, statistics: value.statistics === true }
    }
    // Abweichende Version: Entscheidung erneut einholen.
    return null
  } catch {
    return null
  }
}

export function writeConsent(statistics: boolean): ConsentState {
  const state: ConsentState = {
    version: CONSENT_VERSION,
    statistics,
    decidedAt: new Date().toISOString(),
  }
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Privater Modus oder gesperrter Speicher: Die Auswahl gilt für diese Sitzung.
  }
  window.dispatchEvent(new CustomEvent<ConsentState>('kjh:consent', { detail: state }))
  return state
}

export function clearConsent(): void {
  try {
    window.localStorage.removeItem(CONSENT_STORAGE_KEY)
  } catch {
    /* ignoriert */
  }
  window.dispatchEvent(new CustomEvent<ConsentState>('kjh:consent', { detail: defaultConsent }))
}
