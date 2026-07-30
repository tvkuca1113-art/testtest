#!/usr/bin/env node
/**
 * Erzeugt docs/07-redirect-map.md aus src/lib/legacy-urls.ts.
 *
 * Damit kann die Dokumentation nicht von der Umsetzung abweichen. Nach jeder
 * Änderung an den Regeln erneut ausführen:
 *
 *   node scripts/generate-redirect-map.mjs
 */

import { readFileSync, writeFileSync } from 'node:fs'

const source = readFileSync(new URL('../src/lib/legacy-urls.ts', import.meta.url), 'utf8')

function block(name) {
  const start = source.indexOf(`export const ${name}`)
  const open = source.indexOf('[', source.indexOf('=', start))
  let depth = 0
  for (let index = open; index < source.length; index += 1) {
    if (source[index] === '[') depth += 1
    if (source[index] === ']') {
      depth -= 1
      if (depth === 0) return source.slice(open, index + 1)
    }
  }
  throw new Error(`${name} nicht gefunden`)
}

const clean = (value) => value.replace(/\s+/g, ' ').replace(/'\s*\+\s*'/g, '').trim()

const redirects = [
  ...block('legacyRedirects').matchAll(
    /from:\s*'([^']+)',\s*\n\s*to:\s*'([^']+)',[\s\S]*?evidence:\s*'(\w+)',\s*\n\s*reason:\s*\n?\s*((?:'[^']*'\s*\+?\s*)+)/g,
  ),
].map((match) => ({
  from: match[1],
  to: match[2],
  evidence: match[3],
  reason: clean(match[4].replaceAll("'", '')),
}))

function parseGone(name) {
  return [
    ...block(name).matchAll(
      /path:\s*'([^']+)',\s*\n?\s*evidence:\s*'(\w+)',\s*\n?\s*reason:\s*\n?\s*((?:'[^']*'\s*\+?\s*)+)/g,
    ),
  ].map((match) => ({
    path: match[1],
    evidence: match[2],
    reason: clean(match[3].replaceAll("'", '')),
  }))
}

const gone = parseGone('legacyGone')
const gonePrefixes = parseGone('legacyGonePrefixes')

const label = {
  verified: '**belegt**',
  reported: 'Auftraggeber',
  pattern: 'Muster',
}

const count = (list, kind) => list.filter((entry) => entry.evidence === kind).length

const lines = [
  '# Redirect-Map',
  '',
  '> Diese Datei wird erzeugt. Quelle: [`src/lib/legacy-urls.ts`](../src/lib/legacy-urls.ts).',
  '> Nach Änderungen neu erzeugen: `node scripts/generate-redirect-map.mjs`',
  '',
  'Umgesetzt in [`src/proxy.ts`](../src/proxy.ts), geprüft in',
  '[`tests/legacy-urls.test.mjs`](../tests/legacy-urls.test.mjs).',
  '',
  '## Vorgehen',
  '',
  '| Fall | Antwort | Begründung |',
  '| --- | --- | --- |',
  '| Alt-URL mit inhaltlicher Entsprechung | **301** auf die neue Seite | Erhält den Wert der Adresse und führt Nutzer weiter |',
  '| Demo-URL ohne Entsprechung | **410 Gone** | Sagt Suchmaschinen ausdrücklich, dass es dauerhaft entfernt ist; eine Weiterleitung auf Kanzleiinhalte wäre für Nutzer irreführend |',
  '| Unbekannte URL | **404** mit Wegweisern | Kein Rateverhalten |',
  '',
  '### Drei technische Punkte, die bewusst so gelöst sind',
  '',
  '1. **Echter 301, kein 308.** `permanent: true` in `next.config.ts` erzeugt einen',
  '   308. Fachlich gefordert ist ein 301. Deshalb liegen die Regeln im Proxy.',
  '2. **Keine Ketten.** Alle Alt-URLs endeten auf einen Schrägstrich. Würde Next',
  '   zuerst normalisieren, entstünde je Alt-URL eine Kette (308 → 301). Der Proxy',
  '   löst `/ueber-uns/` in **einem** Schritt auf `/kanzlei` auf.',
  '3. **Query bleibt erhalten.** `/blog/?utm_source=fb` → `/wissen?utm_source=fb`,',
  '   damit Kampagnen-Links messbar bleiben.',
  '',
  '### Beweislage',
  '',
  '- **belegt** — URL im öffentlichen Suchindex mit Titel nachgewiesen',
  '- **Auftraggeber** — ausdrücklich als Demo-Inhalt benannt',
  '- **Muster** — typische Struktur der Vorlage; als 301 angelegt, weil eine',
  '  Weiterleitung auf eine nie existierende URL unschädlich ist, ein 410 auf eine',
  '  noch benötigte URL dagegen schädlich wäre',
  '',
  `## 301 — dauerhafte Weiterleitungen (${redirects.length})`,
  '',
  '| Alt-URL | Ziel | Beweislage | Begründung |',
  '| --- | --- | --- | --- |',
  ...redirects.map(
    (entry) =>
      `| \`${entry.from}\` | \`${entry.to}\` | ${label[entry.evidence] ?? entry.evidence} | ${entry.reason} |`,
  ),
  '',
  `## 410 — dauerhaft entfernt (${gone.length})`,
  '',
  '| Alt-URL | Beweislage | Begründung |',
  '| --- | --- | --- |',
  ...gone.map(
    (entry) => `| \`${entry.path}\` | ${label[entry.evidence] ?? entry.evidence} | ${entry.reason} |`,
  ),
  '',
  `## 410 — ganze Bereiche (${gonePrefixes.length})`,
  '',
  '| Präfix | Beweislage | Begründung |',
  '| --- | --- | --- |',
  ...gonePrefixes.map(
    (entry) => `| \`${entry.path}*\` | ${label[entry.evidence] ?? entry.evidence} | ${entry.reason} |`,
  ),
  '',
  '## Zusammenfassung',
  '',
  '| | belegt | Auftraggeber | Muster | Summe |',
  '| --- | --- | --- | --- | --- |',
  `| 301 | ${count(redirects, 'verified')} | ${count(redirects, 'reported')} | ${count(redirects, 'pattern')} | ${redirects.length} |`,
  `| 410 | ${count(gone, 'verified')} | ${count(gone, 'reported')} | ${count(gone, 'pattern')} | ${gone.length} |`,
  `| 410-Bereiche | ${count(gonePrefixes, 'verified')} | ${count(gonePrefixes, 'reported')} | ${count(gonePrefixes, 'pattern')} | ${gonePrefixes.length} |`,
  '',
  '## Noch zu tun',
  '',
  'Die Liste ist aus dem Suchindex und den Angaben des Auftraggebers',
  'rekonstruiert. Der vollständige Crawl der alten Website stand in der',
  'Bauumgebung nicht zur Verfügung (siehe `docs/01-audit.md`, Abschnitt 0).',
  '',
  '**Vor dem Start bitte ausführen:**',
  '',
  '```bash',
  'TARGET=https://steuerberaterin-hodzic.de npm run audit:crawl',
  '```',
  '',
  'Danach `audit-output/inventory.csv` gegen diese Tabelle abgleichen. Für jede',
  'dort gefundene, hier nicht aufgeführte URL entscheiden:',
  '',
  '1. Inhaltliche Entsprechung vorhanden → Eintrag in `legacyRedirects`.',
  '2. Demo-Inhalt → Eintrag in `legacyGone`.',
  '3. Weder noch → 404 belassen.',
  '',
  'Anschließend `npm test` ausführen: Die Tests prüfen auf Selbstverweise,',
  'doppelte Quellen, Ketten und Überschneidungen zwischen 301 und 410.',
  '',
  '## Prüfung nach dem Start',
  '',
  '```bash',
  'for p in /ueber-uns/ /our-people/ /careers/ /portfolio-management/; do',
  '  curl -s -o /dev/null -w "%{http_code} %{redirect_url}\\n" "https://steuerberaterin-hodzic.de$p"',
  'done',
  '```',
  '',
  'Erwartet: `301` mit Ziel für die ersten beiden, `410` ohne Ziel für die letzten',
  'beiden.',
  '',
]

writeFileSync(new URL('../docs/07-redirect-map.md', import.meta.url), lines.join('\n'))
console.log(
  `docs/07-redirect-map.md erzeugt: ${redirects.length} Weiterleitungen, ${gone.length} 410-Regeln, ${gonePrefixes.length} Bereiche.`,
)
