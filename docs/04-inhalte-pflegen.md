# Inhalte pflegen

Alle Texte liegen in `src/content/`. Wer Texte ändert, muss keine Komponente
anfassen. Nach jeder Änderung:

```bash
npm run check    # Typen, Lint, Tests
npm run build
```

---

## Wo liegt was

| Datei | Inhalt |
| --- | --- |
| `site.ts` | Anschrift, Telefon, E-Mail, Sprechzeiten, **Freigabe-Register** |
| `navigation.ts` | Haupt- und Fußnavigation |
| `home.ts` | Startseite, Abschnitt für Abschnitt |
| `services/unternehmen.ts` | Bereichsseite + 7 Leistungsseiten |
| `services/privatpersonen.ts` | Bereichsseite + 4 Leistungsseiten |
| `services/international.ts` | Bereichsseite + 5 Leistungsseiten |
| `services/standalone.ts` | Gründung, digitale Zusammenarbeit |
| `kanzlei.ts` | Kanzlei, Person, Team, Werte, Partner |
| `wissen.ts` | Wissensbereich, Fristen, Beiträge |
| `faq.ts` | Häufige Fragen |
| `kontakt.ts` | Formular, Beschriftungen, Fehlermeldungen |
| `legal.ts` | Impressum, Datenschutz, Cookies, Barrierefreiheit |
| `bhs.ts` | BHS-Seite samt Glossar |
| `misc.ts` | Leistungsübersicht, 404, Fehlerseite, allgemeine Begriffe |

---

## Häufige Aufgaben

### Telefonnummer oder Anschrift ändern

Nur `practice` in `site.ts`. Wirkt überall: Kopfzeile, Fußzeile, Kontaktseite,
Impressum, JSON-LD, `tel:`-Links.

Bei der Telefonnummer **beide** Felder ändern: `display` (Anzeigeform) und
`e164` (für `tel:`-Links). Ein Test vergleicht sie ziffernweise — er schlägt
fehl, wenn nur eines geändert wurde. Genau dieser Test hat einen echten
Zahlendreher gefunden.

### Eine Aussage freigeben

`confirmations` in `site.ts` von `false` auf `true`. Danach `npm run build`.
Hintergrund und Wortlaut: `docs/08-bestaetigen-checklist.md`.

### Neuen Wissensbeitrag anlegen

In `wissen.ts` an `articles` anfügen:

```ts
{
  slug: 'kurzer-sprechender-slug',
  format: 'steuerklar',
  language: 'de',
  title: 'Titel des Beitrags',
  summary: 'Zwei bis drei Sätze zur Ausgangslage.',
  published: '2026-08-15',
  reviewed: '2026-08-15',      // Datum der fachlichen Prüfung
  author: 'Jasmina Hodzic, Steuerberaterin',
  affected: ['Wer ist betroffen …'],
  relevance: ['Warum es zählt …'],
  checks: ['Was geprüft werden sollte …'],
  relatedService: 'unternehmen/laufende-steuerberatung',
  seo: { intent, focus, supporting, title, description, index: true },
}
```

Die Seite, die Übersicht, die Sitemap und das `Article`-JSON-LD entstehen
automatisch.

**Redaktionelle Regeln:** ein Thema pro Beitrag; keine Empfehlung für einen
Einzelfall; `reviewed` bei jeder Überarbeitung aktualisieren; keine Betragsgrenzen
oder Stichtage nennen, die schnell veralten — beschreiben Sie stattdessen die
Systematik. Ändert sich die Rechtslage, den Beitrag überarbeiten oder entfernen.

### Termin unter „Fristen und Änderungen“ ergänzen

`fristenPage.entries` in `wissen.ts`. Solange die Liste leer ist, erscheint ein
sachlicher Hinweis statt einer leeren Tabelle. Bitte nur Termine eintragen, die
zum Zeitpunkt der Veröffentlichung fachlich geprüft sind.

### Frage zur FAQ hinzufügen

`faq` in `faq.ts`. `featured: true` zeigt sie auch auf der Startseite.
Braucht die Antwort eine Freigabe, `requires: 'schlüssel'` setzen — dann
erscheint sie erst danach.

### Neue Leistungsseite anlegen

1. Objekt in der passenden `services/*.ts` ergänzen (Typ `ServicePage` gibt die
   Pflichtfelder vor — TypeScript meldet, was fehlt).
2. Slug in `order` der Bereichsseite eintragen.
3. Bei Bedarf in `navigation.ts` verlinken.
4. `related` auf zwei bis drei verwandte Seiten setzen.

Route, Breadcrumbs, Sitemap und `Service`-JSON-LD entstehen automatisch.

**Pflicht laut Vorlage:** `situation` (konkrete Ausgangslage, keine Definition),
`forWhom`, `scope`, `faq`, `related`, `cta`. Optional, aber empfohlen: `needed`,
`process`, `decisions`, `boundaries`.

### Bewertungen veröffentlichen

Erst nach Freigabe (`reviews`). Erforderlich: Plattform, Originaldatum,
unveränderter Wortlaut, Einverständnis zur Namensnennung. Keine erfundenen
Branchenbezeichnungen, keine sinnverändernde Kürzung, kein `aggregateRating`
ohne live prüfbare Bewertung.

---

## Was die Tests verhindern

`npm run check` schlägt fehl, wenn:

- eine verbotene Werbeformel auftaucht (unverneint)
- `{title}`, „Lorem ipsum“, `TODO` oder `FIXME` im Inhalt steht
- „Appenzeller“ außerhalb des dokumentierten Audit-Hinweises auftaucht
- ein SEO-Titel länger als 65 Zeichen ist
- zwei Seiten denselben Titel haben
- eine Description länger als 175 Zeichen ist
- eine Freigabe auf `true` steht, die nicht bestätigt wurde
- Anzeigeform und E.164-Form der Telefonnummer nicht übereinstimmen
- eine Leistungsseite einen Pflichtabschnitt vermisst
- „garantier…“ ohne Verneinung im Text steht

Das ist kein Formalismus: Jede dieser Regeln entspricht einer Anforderung aus
dem Berufsrecht oder dem Audit.

---

## Schreibregeln in Kurzform

1. Situation vor Leistung.
2. Kein Ergebnisversprechen — keine Steuerersparnis, keine Rechtssicherheit,
   keine Anerkennung durch das Finanzamt.
3. Fachbegriffe erlaubt, wenn im nächsten Satz erklärt.
4. Grenzen aktiv benennen.
5. Zwei kurze Sätze statt eines langen.
6. Keine Zahl ohne Beleg.
7. Bei Unsicherheit: weglassen. Eine fehlende Aussage schadet nie so viel wie
   eine falsche.
