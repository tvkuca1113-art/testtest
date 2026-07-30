import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const root = new URL('../', import.meta.url).pathname
const read = (relative) => readFileSync(join(root, relative), 'utf8')

function allContentFiles() {
  const base = join(root, 'src/content')
  const files = []
  const walk = (directory) => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name)
      if (entry.isDirectory()) walk(path)
      else if (entry.name.endsWith('.ts')) files.push(path)
    }
  }
  walk(base)
  return files
}

/* -------------------------------------------------- Verbotene Aussagen */

test('Keine Erfolgsversprechen und keine Superlative', () => {
  const forbidden = [
    'beste Steuerberaterin',
    'bester Steuerberater',
    'Nummer 1',
    'Nr. 1',
    'garantierte Steuerersparnis',
    'maximale Steuerersparnis',
    'Steuer leicht gemacht',
    'stressfreie Steuern',
    'Wir kümmern uns um alles',
    'Ihr Partner für Ihren Erfolg',
    'Maßgeschneiderte Lösungen',
    'Ganzheitliche Beratung',
    'Ihr Erfolg ist unser Erfolg',
    'Finanzielle Freiheit',
  ]
  // Verneinte Nennungen sind gewollt: "keine Aussagen ueber garantierte
  // Steuerersparnis" grenzt die Leistung korrekt ab.
  const negated = /\b(kein|keine|keinen|keiner|keines|nicht|ohne|niemals|nie)\b/i

  for (const file of allContentFiles()) {
    const content = readFileSync(file, 'utf8')
    for (const phrase of forbidden) {
      let index = content.indexOf(phrase)
      while (index !== -1) {
        const before = content.slice(Math.max(0, index - 90), index)
        assert.ok(
          negated.test(before),
          `Verbotene Formulierung "${phrase}" in ${file.replace(root, '')}`,
        )
        index = content.indexOf(phrase, index + phrase.length)
      }
    }
  }
})

test('Keine Platzhalter und keine Demo-Reste im Inhalt', () => {
  const forbidden = [
    '{title}',
    'lorem ipsum',
    'Lorem ipsum',
    'TODO',
    'FIXME',
    'Financial Servies',
    'Business Performance Manager',
    'becirovic.edvin',
  ]
  for (const file of allContentFiles()) {
    const content = readFileSync(file, 'utf8')
    for (const phrase of forbidden) {
      // site.ts dokumentiert einige Altlasten absichtlich im Audit-Hinweis.
      if (file.endsWith('site.ts') && phrase === 'becirovic.edvin') continue
      assert.ok(!content.includes(phrase), `"${phrase}" in ${file.replace(root, '')}`)
    }
  }
})

test('Die alte Anschrift erscheint nur im dokumentierten Audit-Hinweis', () => {
  for (const file of allContentFiles()) {
    const content = readFileSync(file, 'utf8')
    if (file.endsWith('site.ts')) continue
    assert.ok(
      !content.includes('Appenzeller'),
      `Alte Anschrift in ${file.replace(root, '')} — sie gehoert zum Lohnsteuerhilfeverein`,
    )
  }
})

/* ------------------------------------------------------ Stammdaten */

test('Anschrift, Telefon und E-Mail sind konsistent hinterlegt', () => {
  const site = read('src/content/site.ts')
  assert.ok(site.includes('Mühlthaler Str. 91c'))
  assert.ok(site.includes('81475'))
  assert.ok(site.includes('+49 (0) 89 541 990 940'))
  assert.ok(site.includes('info@steuerberaterin-hodzic.de'))
  assert.ok(site.includes('einkommensteuer@steuerberaterin-hodzic.de'))
})

test('Die Telefonnummer in E.164 passt zur Anzeige', () => {
  const site = read('src/content/site.ts')
  const display = site.match(/display:\s*'([^']+)'/)?.[1]
  const e164 = site.match(/e164:\s*'([^']+)'/)?.[1]
  assert.ok(display && e164)
  const digitsDisplay = display.replace(/\D/g, '').replace(/^490/, '49')
  const digitsE164 = e164.replace(/\D/g, '')
  assert.equal(digitsDisplay, digitsE164, `${display} passt nicht zu ${e164}`)
})

/* ------------------------------------------------------ Freigaben */

test('Alle Freigaben stehen ausgeliefert auf false', () => {
  const site = read('src/content/site.ts')
  const block = site.slice(
    site.indexOf('export const confirmations'),
    site.indexOf('export type ConfirmationKey'),
  )
  const entries = [...block.matchAll(/^\s{2}(\w+):\s*(true|false),/gm)]
  assert.ok(entries.length >= 20, `nur ${entries.length} Freigaben definiert`)
  for (const [, key, value] of entries) {
    assert.equal(
      value,
      'false',
      `Freigabe "${key}" steht auf true — bitte nur nach schriftlicher Bestaetigung`,
    )
  }
})

/* --------------------------------------------------- SEO-Metadaten */

test('Jede Seite hat Titel und Description in sinnvoller Laenge', () => {
  const titles = []
  const descriptions = []

  for (const file of allContentFiles()) {
    const content = readFileSync(file, 'utf8')
    for (const match of content.matchAll(/^\s*title:\s*'((?:[^'\\]|\\.)+)',$/gm)) {
      titles.push({ file: file.replace(root, ''), value: match[1] })
    }
    for (const match of content.matchAll(
      /^\s*description:\s*\n?\s*'((?:[^'\\]|\\.)+)',$/gm,
    )) {
      descriptions.push({ file: file.replace(root, ''), value: match[1] })
    }
  }

  assert.ok(titles.length >= 20, `nur ${titles.length} Titel gefunden`)

  for (const entry of titles) {
    // Nur SEO-Titel pruefen; kurze Bezeichner in Listen enthalten kein "|".
    if (!entry.value.includes('|')) continue
    assert.ok(
      entry.value.length <= 65,
      `Titel ${entry.value.length} Zeichen (max. 65) in ${entry.file}: ${entry.value}`,
    )
  }

  for (const entry of descriptions) {
    if (entry.value.length < 40) continue
    assert.ok(
      entry.value.length <= 175,
      `Description ${entry.value.length} Zeichen (max. 175) in ${entry.file}`,
    )
  }
})

test('SEO-Titel sind untereinander eindeutig', () => {
  const seen = new Map()
  for (const file of allContentFiles()) {
    const content = readFileSync(file, 'utf8')
    for (const match of content.matchAll(/^\s*title:\s*'((?:[^'\\]|\\.)+)',$/gm)) {
      const value = match[1]
      if (!value.includes('|')) continue
      const existing = seen.get(value)
      assert.ok(!existing, `Titel doppelt in ${existing} und ${file.replace(root, '')}: ${value}`)
      seen.set(value, file.replace(root, ''))
    }
  }
})

/* ------------------------------------------- Struktur der Leistungsseiten */

test('Jede Leistungsseite hat Ausgangslage, Zielgruppe, Umfang, FAQ und CTA', () => {
  for (const file of ['unternehmen', 'privatpersonen', 'international', 'standalone']) {
    const content = read(`src/content/services/${file}.ts`)
    // Nur Leistungsseiten zaehlen: Sie tragen ein `hub`-Feld, Hub-Seiten nicht.
    // Einrueckung 2 bei eigenstaendigen Konstanten, 4 innerhalb eines Arrays.
    const pages = [...content.matchAll(/^\s{2,4}hub:\s/gm)].length
    assert.ok(pages > 0, `keine Leistungsseiten in ${file}.ts`)

    for (const section of ['situation:', 'forWhom:', 'scope:', 'faq:', 'cta:', 'related:']) {
      const count = content.split(section).length - 1
      assert.ok(count >= pages, `${file}.ts: ${count}x "${section}" fuer ${pages} Seiten`)
    }
  }
})

test('Keine Leistungsseite verspricht ein Ergebnis', () => {
  const risky = /\bgarantier/gi
  for (const file of ['unternehmen', 'privatpersonen', 'international', 'standalone']) {
    const content = read(`src/content/services/${file}.ts`)
    for (const match of content.matchAll(risky)) {
      const before = content.slice(Math.max(0, match.index - 90), match.index)
      assert.match(
        before,
        /\b(kein|keine|keinen|keiner|keines|nicht|ohne)\b/i,
        `"garantier..." ohne Verneinung in ${file}.ts: ...${before.slice(-60)}`,
      )
    }
  }
})
