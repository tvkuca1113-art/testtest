#!/usr/bin/env node
/**
 * Startbereitschaft prüfen.
 *
 * Meldet alles, was vor der Veröffentlichung noch geklärt sein muss:
 *  - offene [BESTÄTIGEN]-Punkte
 *  - unvollständige Pflichtangaben im Impressum
 *  - fehlende Umgebungsvariablen
 *  - Inhalte, die noch auf noindex stehen
 *
 * Beendet sich mit Code 1, wenn ein echter Startblocker vorliegt
 * (Pflichtangaben, Formularzustellung). Offene inhaltliche Freigaben werden
 * als Warnung ausgegeben — sie verhindern den Start nicht, weil die
 * betroffenen Aussagen ohnehin nicht ausgeliefert werden.
 *
 * Aufruf: npm run launch:check
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const read = (relative) => readFileSync(join(root, relative), 'utf8')

const colors = {
  reset: '[0m',
  red: '[31m',
  yellow: '[33m',
  green: '[32m',
  dim: '[2m',
  bold: '[1m',
}

const blockers = []
const warnings = []
const notes = []

/* ------------------------------------------------ 1. Freigaben einlesen */

const siteSource = read('src/content/site.ts')
const confirmationsBlock = siteSource.slice(
  siteSource.indexOf('export const confirmations'),
  siteSource.indexOf('export type ConfirmationKey'),
)

const confirmations = {}
for (const match of confirmationsBlock.matchAll(/^\s{2}(\w+):\s*(true|false),/gm)) {
  confirmations[match[1]] = match[2] === 'true'
}

const open = Object.entries(confirmations).filter(([, value]) => value === false)
const done = Object.entries(confirmations).filter(([, value]) => value === true)

if (open.length > 0) {
  warnings.push(
    `${open.length} von ${Object.keys(confirmations).length} Freigaben offen: ${open
      .map(([key]) => key)
      .join(', ')}`,
  )
  notes.push(
    'Offene Freigaben werden nicht ausgeliefert. Die betroffenen Aussagen fehlen vollstaendig, ' +
      'es erscheinen keine Platzhalter. Details: docs/08-bestaetigen-checklist.md',
  )
}
if (done.length > 0) {
  notes.push(`Erteilte Freigaben: ${done.map(([key]) => key).join(', ')}`)
}

/* -------------------------------- 2. Pflichtangaben im Impressum pruefen */

const legalSource = read('src/content/legal.ts')
const pendingBlock = legalSource.slice(
  legalSource.indexOf('pending: ['),
  legalSource.indexOf('disputeResolution:'),
)

for (const match of pendingBlock.matchAll(
  /key:\s*'(\w+)'[\s\S]{0,200}?label:\s*'([^']+)'[\s\S]{0,200}?value:\s*'([^']*)'/g,
)) {
  const [, key, label, value] = match
  if (value.trim().length === 0) {
    blockers.push(`Impressum: Pflichtangabe "${label}" (${key}) ist leer.`)
  }
}

/* ------------------------------------------- 3. Umgebungsvariablen pruefen */

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
if (!siteUrl) {
  warnings.push(
    'NEXT_PUBLIC_SITE_URL ist nicht gesetzt. Ohne diese Variable werden Canonicals, ' +
      'sitemap.xml und JSON-LD gegen den Vorgabewert gebaut.',
  )
} else if (!/^https:\/\//.test(siteUrl)) {
  blockers.push(`NEXT_PUBLIC_SITE_URL muss mit https:// beginnen (aktuell: ${siteUrl}).`)
}

const transport = (process.env.MAIL_TRANSPORT ?? 'log').toLowerCase()
if (transport === 'log') {
  blockers.push(
    'MAIL_TRANSPORT ist "log". Formularanfragen werden nur ins Server-Log geschrieben und ' +
      'erreichen die Kanzlei nicht. Vor dem Start auf "smtp" oder "webhook" umstellen.',
  )
}
if (transport === 'smtp' && !process.env.SMTP_HOST) {
  blockers.push('MAIL_TRANSPORT=smtp, aber SMTP_HOST fehlt.')
}
if (transport === 'webhook' && !process.env.MAIL_WEBHOOK_URL) {
  blockers.push('MAIL_TRANSPORT=webhook, aber MAIL_WEBHOOK_URL fehlt.')
}

if (process.env.NEXT_PUBLIC_SHOW_REVIEW_MARKERS === 'true') {
  blockers.push(
    'NEXT_PUBLIC_SHOW_REVIEW_MARKERS=true. Die [BESTAETIGEN]-Marker wuerden oeffentlich ' +
      'sichtbar sein. Fuer die Produktion auf false setzen.',
  )
}

const analyticsScript = process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT_URL
const analyticsId = process.env.NEXT_PUBLIC_ANALYTICS_SITE_ID
if (analyticsScript && !analyticsId) {
  blockers.push('NEXT_PUBLIC_ANALYTICS_SCRIPT_URL ist gesetzt, aber NEXT_PUBLIC_ANALYTICS_SITE_ID fehlt.')
}
if (analyticsScript && /google|gtag|googletagmanager/i.test(analyticsScript)) {
  blockers.push(
    'Als Analytics ist ein Google-Dienst konfiguriert. Das widerspricht dem Datenschutzkonzept ' +
      'dieser Website (siehe docs/14-third-party-inventory.md).',
  )
}
if (!analyticsScript) {
  notes.push(
    'Keine Reichweitenmessung konfiguriert. Es wird kein Analyseskript ausgeliefert und ' +
      'kein Einwilligungshinweis angezeigt.',
  )
}

/* ------------------------------------------------- 4. noindex-Seiten melden */

const noindexPages = []
if (!confirmations.bhsPagePublished || !confirmations.languagesBhs) noindexPages.push('/bhs')
if (!confirmations.companyFormationService) noindexPages.push('/unternehmen-gruenden')
if (!confirmations.poreznaKafa) noindexPages.push('/wissen/porezna-kafa')
noindexPages.push('/cookie-einstellungen (dauerhaft, gewollt)')

notes.push(`Nicht indexiert: ${noindexPages.join(', ')}`)

/* ------------------------------------------- 5. Verbotene Aussagen suchen */

const forbidden = [
  'beste Steuerberaterin',
  'Nummer 1',
  'garantiert',
  '200+',
  '7+ Experten',
  '10+ Jahre',
  '4.8/5',
  '4,8/5',
  'becirovic.edvin',
  'Appenzeller',
  'Financial Servies',
  '{title}',
  'lorem ipsum',
]

const contentFiles = [
  'src/content/site.ts',
  'src/content/home.ts',
  'src/content/kanzlei.ts',
  'src/content/faq.ts',
  'src/content/kontakt.ts',
  'src/content/legal.ts',
  'src/content/wissen.ts',
  'src/content/bhs.ts',
  'src/content/misc.ts',
  'src/content/services/unternehmen.ts',
  'src/content/services/privatpersonen.ts',
  'src/content/services/international.ts',
  'src/content/services/standalone.ts',
]

/**
 * Verneinte Nennungen sind erlaubt und sogar gewollt: Sätze wie „keine
 * garantierte Rechtssicherheit“ oder „es wird kein Ergebnis versprochen“
 * grenzen die Leistung korrekt ab. Geprüft wird deshalb der Textabschnitt
 * unmittelbar vor dem Treffer.
 */
const negations = /\b(kein|keine|keinen|keiner|keines|nicht|ohne|niemals|nie)\b/i

for (const file of contentFiles) {
  const source = read(file)
  for (const phrase of forbidden) {
    let index = source.indexOf(phrase)
    while (index !== -1) {
      const before = source.slice(Math.max(0, index - 90), index)
      const negated = negations.test(before)

      if (!negated) {
        const message = `Unerwuenschte Formulierung "${phrase}" in ${file}.`
        // Der Audit-Hinweis in site.ts nennt einige Begriffe absichtlich, um
        // sie dauerhaft zu dokumentieren. Dort wird nur gewarnt.
        if (file === 'src/content/site.ts') warnings.push(`${message} (Audit-Hinweis pruefen)`)
        else blockers.push(message)
        break
      }

      index = source.indexOf(phrase, index + phrase.length)
    }
  }
}

/* ------------------------------------------------------------ 6. Ausgabe */

const line = '─'.repeat(72)
console.log(`\n${colors.bold}Startbereitschaft — Kanzlei Jasmina Hodzic${colors.reset}\n${line}`)

if (blockers.length > 0) {
  console.log(`\n${colors.red}${colors.bold}Startblocker (${blockers.length})${colors.reset}`)
  for (const item of blockers) console.log(`${colors.red}  ✗${colors.reset} ${item}`)
}

if (warnings.length > 0) {
  console.log(`\n${colors.yellow}${colors.bold}Offen (${warnings.length})${colors.reset}`)
  for (const item of warnings) console.log(`${colors.yellow}  !${colors.reset} ${item}`)
}

if (notes.length > 0) {
  console.log(`\n${colors.dim}Hinweise${colors.reset}`)
  for (const item of notes) console.log(`${colors.dim}  ·${colors.reset} ${item}`)
}

console.log(`\n${line}`)
if (blockers.length === 0) {
  console.log(`${colors.green}Keine Startblocker.${colors.reset}`)
  if (warnings.length > 0) {
    console.log(
      `${colors.yellow}Es gibt offene inhaltliche Freigaben — die betroffenen Aussagen werden nicht ausgeliefert.${colors.reset}`,
    )
  }
  console.log()
  process.exit(0)
}

console.log(
  `${colors.red}${blockers.length} Startblocker. Bitte vor der Veroeffentlichung beheben.${colors.reset}\n`,
)
process.exit(1)
