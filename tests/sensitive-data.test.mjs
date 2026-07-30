import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'

/**
 * Prueft die Erkennung sensibler Angaben im Freitextfeld des Kontaktformulars.
 *
 * Die Funktion wird aus der TypeScript-Quelle uebernommen und hier in
 * JavaScript ausgefuehrt — sie enthaelt keine Typannotationen im Rumpf, sodass
 * das ohne Build-Schritt moeglich ist. Weicht die Quelle ab, schlaegt der Test
 * beim Extrahieren fehl und faellt damit auf.
 */
const source = readFileSync(new URL('../src/lib/form-schema.ts', import.meta.url), 'utf8')
const start = source.indexOf('export function containsSensitiveData')
assert.notEqual(start, -1, 'containsSensitiveData nicht gefunden')

let depth = 0
let end = -1
for (let index = source.indexOf('{', start); index < source.length; index += 1) {
  if (source[index] === '{') depth += 1
  if (source[index] === '}') {
    depth -= 1
    if (depth === 0) {
      end = index + 1
      break
    }
  }
}
assert.notEqual(end, -1, 'Funktionsrumpf nicht geschlossen')

const body = source
  .slice(start, end)
  .replace('export function containsSensitiveData(text: string): boolean', 'function impl(text)')

const containsSensitiveData = new Function(`${body}; return impl`)()

test('Erkennt eine Steuer-Identifikationsnummer', () => {
  assert.equal(containsSensitiveData('Meine Steuer-ID ist 12345678901.'), true)
  assert.equal(containsSensitiveData('Steuer ID: 12 345 678 901'), true)
  assert.equal(containsSensitiveData('IdNr 45678912340'), true)
})

test('Erkennt eine IBAN', () => {
  assert.equal(containsSensitiveData('Bitte an DE89 3704 0044 0532 0130 00 senden.'), true)
  assert.equal(containsSensitiveData('iban de89370400440532013000'), true)
})

test('Telefonnummern loesen keinen Fehlalarm aus', () => {
  assert.equal(containsSensitiveData('Erreichbar unter 0151 41638247.'), false)
  assert.equal(containsSensitiveData('Tel. +49 89 541 990 940'), false)
  assert.equal(containsSensitiveData('Meine Nummer: 089/54199094'), false)
})

test('Gewoehnliche Anliegen werden durchgelassen', () => {
  const texts = [
    'Wir sind eine GmbH mit 12 Mitarbeitenden und suchen laufende Betreuung.',
    'Ich habe 2024 eine Wohnung in Kroatien vermietet und moechte wissen, was zu erklaeren ist.',
    'Meine Mutter moechte mir ein Haus uebertragen. Wir wohnen beide in Muenchen.',
    'Umsatz etwa 850000 Euro im Jahr 2025.',
    'Es geht um das Steuerjahr 2023 und eine Abfindung von 45000 Euro.',
  ]
  for (const text of texts) {
    assert.equal(containsSensitiveData(text), false, `Fehlalarm bei: ${text}`)
  }
})

test('Leerer und kurzer Text ist unproblematisch', () => {
  assert.equal(containsSensitiveData(''), false)
  assert.equal(containsSensitiveData('Hallo'), false)
})
