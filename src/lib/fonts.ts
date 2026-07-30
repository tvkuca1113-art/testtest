import localFont from 'next/font/local'

/**
 * Schriften werden ausschliesslich selbst gehostet.
 * Keine Verbindung zu fonts.googleapis.com oder fonts.gstatic.com.
 *
 * Verwendet werden die variablen Schnitte (Gewichtsachse) von
 *   - Source Serif 4 (SIL Open Font License 1.1) — editoriale Aussagen
 *   - Manrope        (SIL Open Font License 1.1) — Interface und Fliesstext
 * Lizenztexte: public/fonts/LICENSE-*.txt
 *
 * Warum je zwei Instanzen pro Familie:
 * Die Distribution liefert `latin` und `latin-ext` als getrennte Dateien.
 * `latin-ext` enthaelt die fuer BHS notwendigen Zeichen (č, ć, š, ž, đ).
 * Da next/font/local keine `unicode-range` pro Quelle unterstuetzt, werden
 * beide Schnitte als eigene Familien geladen und im Font-Stack hintereinander
 * gesetzt. Browser ersetzen fehlende Zeichen zeichenweise aus der naechsten
 * Familie und laden `latin-ext` nur dann, wenn eine Seite solche Zeichen
 * tatsaechlich verwendet. Die deutsche Seite laedt die Datei also nicht.
 *
 * `adjustFontFallback` ist nur auf der primaeren (latin) Instanz aktiv:
 * Next.js berechnet daraus eine metrisch angepasste Ersatzschrift
 * (size-adjust, ascent/descent-override) und verhindert so Layout-Shift
 * waehrend des Ladens (CLS).
 */

export const serifLatin = localFont({
  src: '../assets/fonts/source-serif-4-latin.woff2',
  variable: '--font-serif-latin',
  display: 'swap',
  weight: '200 900',
  style: 'normal',
  preload: true,
  adjustFontFallback: 'Times New Roman',
  fallback: ['Georgia', 'Times New Roman', 'serif'],
})

export const serifLatinExt = localFont({
  src: '../assets/fonts/source-serif-4-latin-ext.woff2',
  variable: '--font-serif-latin-ext',
  display: 'swap',
  weight: '200 900',
  style: 'normal',
  // Nur laden, wenn ein Zeichen daraus benoetigt wird.
  preload: false,
  adjustFontFallback: false,
  fallback: ['Georgia', 'Times New Roman', 'serif'],
})

export const sansLatin = localFont({
  src: '../assets/fonts/manrope-latin.woff2',
  variable: '--font-sans-latin',
  display: 'swap',
  weight: '200 800',
  style: 'normal',
  preload: true,
  adjustFontFallback: 'Arial',
  fallback: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
})

export const sansLatinExt = localFont({
  src: '../assets/fonts/manrope-latin-ext.woff2',
  variable: '--font-sans-latin-ext',
  display: 'swap',
  weight: '200 800',
  style: 'normal',
  preload: false,
  adjustFontFallback: false,
  fallback: ['ui-sans-serif', 'system-ui', 'Segoe UI', 'Arial', 'sans-serif'],
})

export const fontClassName = [
  serifLatin.variable,
  serifLatinExt.variable,
  sansLatin.variable,
  sansLatinExt.variable,
].join(' ')
