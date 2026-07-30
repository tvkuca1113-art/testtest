import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'

/**
 * Prueft die E-Mail-Erkennung des Kontaktformulars.
 *
 * Die Funktion wird aus der TypeScript-Quelle uebernommen und hier ausgefuehrt.
 * Sie enthaelt im Rumpf keine Typannotationen, deshalb ist das ohne
 * Build-Schritt moeglich. Weicht die Quelle strukturell ab, schlaegt bereits
 * das Extrahieren fehl und faellt damit auf.
 */
const source = readFileSync(new URL('../src/lib/form-schema.ts', import.meta.url), 'utf8')

function extractFunction(signature, name) {
  const start = source.indexOf(signature)
  assert.notEqual(start, -1, `${name} nicht gefunden`)
  let depth = 0
  for (let index = source.indexOf('{', start); index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    if (source[index] === '}') {
      depth -= 1
      if (depth === 0) {
        return source
          .slice(start, index + 1)
          .replace(signature, `function impl(value)`)
          .replace('const [local, domain] = parts as [string, string]', 'const [local, domain] = parts')
      }
    }
  }
  throw new Error(`${name}: Rumpf nicht geschlossen`)
}

const isEmail = new Function(
  `${extractFunction('function isEmail(value: string): boolean', 'isEmail')}; return impl`,
)()

test('Gueltige Adressen werden angenommen', () => {
  const valid = [
    'info@steuerberaterin-hodzic.de',
    'einkommensteuer@steuerberaterin-hodzic.de',
    'j.hodzic@example.com',
    'vorname.nachname+kanzlei@example.co.uk',
    'a_b-c@sub.example.de',
    "o'brien@example.de",
  ]
  for (const value of valid) {
    assert.equal(isEmail(value), true, `sollte gueltig sein: ${value}`)
  }
})

test('Ungueltige Adressen werden abgewiesen', () => {
  const invalid = [
    '',
    'kein-at-zeichen.de',
    '@example.de',
    'name@',
    'name@ohnepunkt',
    'name@.example.de',
    'name@example.de.',
    'name@exa..mple.de',
    'zwei@at@example.de',
    'mit leerzeichen@example.de',
    'name@example.de, zweite@example.de',
    'name@example.de;weitere@example.de',
    '"quote"@example.de',
    'name<script>@example.de',
    'a@b.c',
  ]
  for (const value of invalid) {
    assert.equal(isEmail(value), false, `sollte ungueltig sein: ${JSON.stringify(value)}`)
  }
})

test('Kein Zeilenumbruch kommt durch (Schutz vor Header-Injection)', () => {
  assert.equal(isEmail('name@example.de\nBcc: fremd@example.com'), false)
  assert.equal(isEmail('name@example.de\r\nSubject: x'), false)
})

test('Das Formular fragt keine sensiblen Felder ab', () => {
  const form = readFileSync(
    new URL('../src/components/contact/ContactForm.tsx', import.meta.url),
    'utf8',
  )
  // Kein Dateifeld: vertrauliche Unterlagen sollen diesen Weg nicht nehmen.
  assert.doesNotMatch(form, /type="file"/, 'Formular enthaelt ein Dateifeld')
  assert.doesNotMatch(form, /enctype=/, 'Formular enthaelt enctype (Datei-Upload)')

  for (const name of ['steuernummer', 'steuerid', 'iban', 'geburtsdatum', 'sozialversicherung']) {
    assert.doesNotMatch(
      form,
      new RegExp(`name="${name}"`, 'i'),
      `Formular fragt "${name}" ab — das ist ausgeschlossen`,
    )
  }
})

test('Die Feldreihenfolge deckt alle Formularfelder ab', () => {
  const order = source.slice(source.indexOf('export const fieldOrder'), source.indexOf('] as const'))
  for (const field of [
    'anliegen',
    'name',
    'email',
    'telefon',
    'unternehmen',
    'sprache',
    'weg',
    'nachricht',
    'datenschutz',
  ]) {
    assert.ok(order.includes(`'${field}'`), `${field} fehlt in fieldOrder`)
  }
})
