import { kontaktPage } from '@/content/kontakt'

/**
 * Validierung des Kontaktformulars.
 *
 * Eine Implementierung fuer Browser und Server. Verbindlich ist immer die
 * Serverpruefung; im Browser dient dieselbe Funktion nur der schnellen
 * Rueckmeldung.
 *
 * Bewusst ohne Validierungsbibliothek: Das Formular hat neun Felder mit
 * einfachen Regeln. Eine Bibliothek wuerde dafuer rund 300 KB an
 * Browser-JavaScript kosten (gemessen), ohne dass die Pruefung besser wuerde.
 * Die Regeln sind vollstaendig in tests/ abgedeckt.
 *
 * Bewusst NICHT abgefragt werden: Steuer-Identifikationsnummer, Steuernummer,
 * Sozialversicherungsnummer, Bankverbindung, Geburtsdatum und Dateianhaenge.
 * Das Formular hat kein Dateifeld, damit vertrauliche Unterlagen diesen Weg
 * gar nicht nehmen koennen.
 */

const errors = kontaktPage.errors

/**
 * Erkennt Angaben, die nicht ueber dieses Formular laufen sollen.
 *
 * - IBAN-Muster. Einzelne Leerzeichen zwischen den Zeichen sind zugelassen,
 *   damit sowohl "DE89 3704 0044 0532 0130 00" als auch die zusammenhaengende
 *   Schreibweise erkannt wird.
 * - Elfstellige Zahlen, die nicht mit 0 beginnen: Die deutsche
 *   Steuer-Identifikationsnummer hat elf Stellen und beginnt nie mit 0.
 *   Deutsche Telefonnummern beginnen mit 0 oder + und loesen daher keinen
 *   Fehlalarm aus.
 * - Ausdrueckliche Nennung einer Steuer-Identifikationsnummer mit Ziffernfolge.
 */
export function containsSensitiveData(text: string): boolean {
  if (/\b[A-Z]{2}\d{2}(?:[ ]?[A-Z0-9]){11,30}\b/.test(text.toUpperCase())) return true

  // Trennzeichen innerhalb von Ziffernfolgen entfernen, damit "12 345 678 901"
  // ebenfalls erkannt wird.
  const normalized = text.replace(/(?<=\d)[\s./-](?=\d)/g, '')

  // Telefonnummern ausklammern.
  const withoutPhones = normalized.replace(/[+0]\d{6,}/g, ' ')

  if (/\b[1-9]\d{10}\b/.test(withoutPhones)) return true

  if (/(steuer[-\s]?id|steuerident|identifikationsnummer|idnr)\D{0,12}\d{6,}/i.test(normalized)) {
    return true
  }

  return false
}

/** Feldnamen in der Reihenfolge, in der Fehler in der Uebersicht erscheinen. */
export const fieldOrder = [
  'anliegen',
  'name',
  'email',
  'telefon',
  'unternehmen',
  'sprache',
  'weg',
  'nachricht',
  'datenschutz',
] as const

export type FieldName = (typeof fieldOrder)[number]

export type Anfrage = {
  anliegen: string
  name: string
  email: string
  telefon: string
  unternehmen: string
  sprache: string
  weg: string
  nachricht: string
  datenschutz: true
  /** Fuer Menschen unsichtbares Feld. Muss leer bleiben. */
  fax: string
  /** Zeitpunkt des Formularaufbaus in Millisekunden. */
  gestartet: number
}

export type FieldErrors = Partial<Record<FieldName, string>>

export type ValidationResult =
  | { ok: true; data: Anfrage }
  | { ok: false; fieldErrors: FieldErrors; honeypot: boolean }

/** Liest einen Wert als getrimmte Zeichenkette; alles andere wird verworfen. */
function str(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  // Steuerzeichen entfernen (schuetzt u. a. gegen Header-Injection).
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max)
}

/**
 * E-Mail-Pruefung. Absichtlich pragmatisch: genau ein @, davor und danach
 * Inhalt, ein Punkt in der Domain, keine Leerzeichen. Eine strengere Regel
 * wuerde gueltige Adressen abweisen, ohne Sicherheit zu gewinnen — ob die
 * Adresse existiert, zeigt erst die Antwort.
 */
function isEmail(value: string): boolean {
  if (value.length < 6 || value.length > 254) return false
  if (/[\s<>",;]/.test(value)) return false
  const parts = value.split('@')
  if (parts.length !== 2) return false
  const [local, domain] = parts as [string, string]
  if (local.length === 0 || domain.length < 3) return false
  if (!domain.includes('.')) return false
  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) return false
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+$/i.test(local) && /^[a-z0-9.-]+$/i.test(domain)
}

export function validateAnfrage(input: unknown): ValidationResult {
  const raw = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>
  const fieldErrors: FieldErrors = {}

  const anliegen = str(raw.anliegen, 60)
  const name = str(raw.name, 120)
  const email = str(raw.email, 254).toLowerCase()
  const telefon = str(raw.telefon, 40)
  const unternehmen = str(raw.unternehmen, 160)
  const sprache = str(raw.sprache, 40)
  const weg = str(raw.weg, 40)
  const nachricht = str(raw.nachricht, 4000)
  const datenschutz = raw.datenschutz === true
  const fax = str(raw.fax, 200)
  const gestartet =
    typeof raw.gestartet === 'number' && Number.isFinite(raw.gestartet) && raw.gestartet >= 0
      ? raw.gestartet
      : 0

  if (anliegen.length === 0) fieldErrors.anliegen = errors.anliegen

  if (name.length < 2 || name.split(/\s+/).filter(Boolean).length < 2) {
    fieldErrors.name = errors.name
  }

  if (!isEmail(email)) fieldErrors.email = errors.email

  if (nachricht.length < 10) fieldErrors.nachricht = errors.nachricht
  else if (typeof raw.nachricht === 'string' && raw.nachricht.trim().length > 4000) {
    fieldErrors.nachricht = errors.nachrichtLang
  } else if (containsSensitiveData(nachricht)) {
    fieldErrors.nachricht = errors.sensitiveData
  }

  if (!datenschutz) fieldErrors.datenschutz = errors.datenschutz

  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, fieldErrors, honeypot: fax.length > 0 }
  }

  return {
    ok: true,
    data: {
      anliegen,
      name,
      email,
      telefon,
      unternehmen,
      sprache,
      weg,
      nachricht,
      datenschutz: true,
      fax,
      gestartet,
    },
  }
}

export type ApiResponse =
  | { ok: true }
  | { ok: false; kind: 'validation'; fieldErrors: FieldErrors }
  | { ok: false; kind: 'rate-limit' }
  | { ok: false; kind: 'error' }
