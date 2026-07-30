import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'

/**
 * Die Tests lesen die Regeln aus der TypeScript-Quelle, damit keine zweite
 * Datenhaltung entsteht. Ein Build-Schritt fuer die Tests wird dadurch
 * vermieden.
 */
const source = readFileSync(new URL('../src/lib/legacy-urls.ts', import.meta.url), 'utf8')

function extractBlock(name) {
  const start = source.indexOf(`export const ${name}`)
  assert.notEqual(start, -1, `${name} nicht gefunden`)
  // Nicht das erste '[' nehmen: Das steckt in der Typannotation
  // (`readonly LegacyRedirect[]`). Gesucht ist das '[' hinter dem '='.
  const open = source.indexOf('[', source.indexOf('=', start))
  let depth = 0
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === '[') depth += 1
    if (source[index] === ']') {
      depth -= 1
      if (depth === 0) return source.slice(open, index + 1)
    }
  }
  throw new Error(`Block ${name} nicht geschlossen`)
}

function parseRedirects() {
  const block = extractBlock('legacyRedirects')
  return [...block.matchAll(/from:\s*'([^']+)',\s*\n\s*to:\s*'([^']+)'/g)].map((match) => ({
    from: match[1],
    to: match[2],
  }))
}

function parseGone(name) {
  const block = extractBlock(name)
  return [...block.matchAll(/path:\s*'([^']+)'/g)].map((match) => match[1])
}

const redirects = parseRedirects()
const gone = parseGone('legacyGone')
const gonePrefixes = parseGone('legacyGonePrefixes')

test('Es gibt Weiterleitungen und 410-Regeln', () => {
  assert.ok(redirects.length >= 20, `nur ${redirects.length} Weiterleitungen`)
  assert.ok(gone.length >= 20, `nur ${gone.length} 410-Regeln`)
})

test('Keine Weiterleitung zeigt auf sich selbst', () => {
  for (const rule of redirects) {
    assert.notEqual(
      rule.from.replace(/\/+$/, '').toLowerCase(),
      rule.to.replace(/\/+$/, '').toLowerCase(),
      `Selbstverweis: ${rule.from}`,
    )
  }
})

test('Keine doppelten Quellpfade', () => {
  const seen = new Set()
  for (const rule of redirects) {
    const key = rule.from.toLowerCase()
    assert.ok(!seen.has(key), `Quellpfad doppelt: ${rule.from}`)
    seen.add(key)
  }
})

test('Keine Weiterleitungsketten (Ziel ist nie selbst eine Quelle)', () => {
  const sources = new Set(redirects.map((rule) => rule.from.toLowerCase()))
  for (const rule of redirects) {
    assert.ok(
      !sources.has(rule.to.toLowerCase()),
      `Kette: ${rule.from} -> ${rule.to}, und ${rule.to} wird selbst weitergeleitet`,
    )
  }
})

test('Ein Pfad ist nie gleichzeitig Weiterleitung und 410', () => {
  const redirectSources = new Set(redirects.map((rule) => rule.from.toLowerCase()))
  for (const path of gone) {
    assert.ok(!redirectSources.has(path.toLowerCase()), `${path} ist 301 und 410 zugleich`)
  }
})

test('410-Praefixe kollidieren nicht mit Weiterleitungszielen', () => {
  const targets = redirects.map((rule) => rule.to.toLowerCase())
  for (const prefix of gonePrefixes) {
    const normalized = prefix.replace(/\/+$/, '').toLowerCase()
    for (const target of targets) {
      assert.ok(
        !target.startsWith(`${normalized}/`) && target !== normalized,
        `Weiterleitungsziel ${target} liegt unter dem 410-Praefix ${prefix}`,
      )
    }
  }
})

test('Alle Ziele sind absolute Pfade auf dieser Website', () => {
  for (const rule of redirects) {
    assert.match(rule.to, /^\//, `Ziel nicht absolut: ${rule.to}`)
    assert.doesNotMatch(rule.to, /^https?:/, `Ziel verweist nach aussen: ${rule.to}`)
  }
})

test('Die nachgewiesenen Demo-URLs sind erfasst', () => {
  // Im oeffentlichen Suchindex belegt (siehe docs/01-audit.md).
  assert.ok(gone.includes('/careers'), '/careers fehlt in der 410-Liste')
  assert.ok(
    gone.includes('/2023/07/27/expert-manager-machine-learning-ai-engineer'),
    'Demo-Stellenbeitrag fehlt in der 410-Liste',
  )
  const froms = redirects.map((rule) => rule.from)
  assert.ok(froms.includes('/ueber-uns'), '/ueber-uns fehlt in der Weiterleitungsliste')
  assert.ok(froms.includes('/our-people'), '/our-people fehlt in der Weiterleitungsliste')
})

test('Jede Regel ist begruendet und mit Beweislage versehen', () => {
  const reasons = [...source.matchAll(/reason:\s*\n?\s*'/g)].length
  const evidence = [...source.matchAll(/evidence:\s*'(verified|reported|pattern)'/g)].length
  const total = redirects.length + gone.length + gonePrefixes.length
  assert.ok(evidence >= total, `${evidence} Beweisangaben fuer ${total} Regeln`)
  assert.ok(reasons > 0, 'keine Begruendungen gefunden')
})
