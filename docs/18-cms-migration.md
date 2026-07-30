# Weg zu einem CMS und zu mehrsprachigen Routen

## 1. Warum der Inhalt jetzt in Dateien liegt

Die Aufgabenstellung nennt ein „strukturiertes CMS für Artikel, Team und
Leistungen“ als Vorzugslösung. Umgesetzt ist stattdessen eine **typisierte
Inhaltsschicht** in `src/content/`. Die Gründe sind sachlich, nicht bequem:

| Grund | Erläuterung |
| --- | --- |
| **Keine weitere Auftragsverarbeitung** | Ein gehostetes CMS ist ein zusätzlicher Dienstleister mit Vertrag nach Art. 28 DSGVO. Für eine Kanzlei mit Verschwiegenheitspflicht ist jeder vermiedene Dienstleister ein Gewinn. |
| **Die Freigabelogik lebt im Typsystem** | `confirmations` verhindert, dass unbestätigte Aussagen erscheinen. In einem CMS wäre das eine Konvention, hier ist es ein Compilerfehler. |
| **Tests greifen auf den Inhalt zu** | Verbotene Werbeformeln, Titel-Längen, Telefonnummern-Konsistenz und die Pflichtabschnitte jeder Leistungsseite werden automatisch geprüft. Bei einem externen CMS liegt der Inhalt außerhalb der Prüfung. |
| **Änderungen sind nachvollziehbar** | Jede Textänderung ist ein Commit mit Autor und Datum. Bei einem regulierten Beruf ist das ein echter Vorteil. |
| **Es gibt wenig Bewegung** | Rund ein Beitrag pro Monat. Ein CMS wäre mehr Verwaltung als Nutzen. |

Der Nachteil ist klar: **Ohne technische Hilfe kann die Kanzlei keine Texte
ändern.** Wenn sich das als hinderlich erweist, ist der Umstieg vorbereitet.

---

## 2. Wann ein CMS sinnvoll wird

Ein Wechsel lohnt, sobald mindestens zwei Punkte zutreffen:

- Die Kanzlei möchte Beiträge selbst veröffentlichen.
- Es erscheinen mehr als etwa zwei Beiträge pro Monat.
- Mehrere Personen pflegen Inhalte.
- Bilder sollen selbst ausgetauscht werden.
- Es soll einen Freigabeschritt mit Vorschau geben.

Bei einem Beitrag pro Monat und einer Person: nicht wechseln.

---

## 3. Empfehlung und Vorgehen

**Empfohlen: Payload CMS**, selbst gehostet neben der Website. Gründe: keine
Drittlandübermittlung, Daten in der eigenen Datenbank, gute Unterstützung für
Next.js, und die Freigabelogik lässt sich als Feld nachbauen.

Alternative bei geringer Änderungsfrequenz: **Git-basierte Redaktion**
(Markdown im Repository, Bearbeitung über die GitHub-Oberfläche). Kein
zusätzlicher Dienst, aber auch keine Vorschau.

Nicht empfohlen: gehostete CMS ohne EU-Verarbeitung — sie würden die
Datenschutzargumentation dieser Website beschädigen.

### Reihenfolge des Umstiegs

Wichtig: **schrittweise**, nicht alles auf einmal.

**Schritt 1 — nur Beiträge.** Sie ändern sich am häufigsten und haben die
einfachste Struktur.

Sammlung nach dem bestehenden `Article`-Typ anlegen
(`src/content/types.ts`): `slug`, `title`, `summary`, `published`, `reviewed`,
`author`, `affected[]`, `relevance[]`, `checks[]`, `relatedService`, `seo`.

Zwei Felder sind Pflicht und dürfen nicht wegfallen:

- **`reviewed`** — Datum der letzten fachlichen Prüfung. Es steht sichtbar auf
  jedem Beitrag und ist der Grund, warum die Beiträge glaubwürdig sind.
- **`relatedService`** — die Verbindung zur passenden Leistung.

Dann `articles` in `wissen.ts` durch einen Abruf ersetzen. Die Seiten,
die Übersicht, die Sitemap und das `Article`-JSON-LD funktionieren
unverändert weiter, weil sie nur den Typ kennen.

**Schritt 2 — Team und Kooperationspartner.** Ebenfalls einfach, ändert sich
selten. Wichtig: Das Feld zur Unterscheidung zwischen Angestellten,
Berufsträgern, Dienstleistern und unabhängigen Partnern muss erhalten bleiben
(`docs/08`, D1).

**Schritt 3 — Leistungsseiten.** Zuletzt, denn sie sind stark strukturiert
(`situation`, `forWhom`, `scope`, `needed`, `process`, `decisions`,
`boundaries`, `faq`, `related`, `cta`). Diese Struktur ist der Grund, weshalb die
Seiten funktionieren — sie darf nicht durch einen Freitext-Editor ersetzt werden.
Im CMS als wiederholbare Feldgruppen abbilden, nicht als ein großes Textfeld.

**Nicht migrieren:** `site.ts` mit den Stammdaten und `confirmations`. Diese
Daten sollen bewusst nur über einen Commit änderbar sein — sie tragen die
Impressumsangaben und die Freigabelogik.

### Was nach jedem Schritt gelten muss

- [ ] `npm run check` grün
- [ ] Tests, die den Inhalt prüfen, auf die neue Quelle umgestellt — nicht
      gelöscht
- [ ] Freigabelogik weiterhin wirksam (unbestätigte Aussagen erscheinen nicht)
- [ ] `npm run audit:links` ohne Befunde
- [ ] Sitemap unverändert vollständig

Der letzte Punkt ist der wichtigste: Die Freigabelogik ist die zentrale
Schutzvorrichtung dieser Website. Wenn sie beim Umstieg verloren geht, können
unbestätigte Aussagen online gehen — genau das Problem, das der Relaunch
beseitigt hat.

---

## 4. Mehrsprachige Routen

Heute: Die deutsche Website und `/bhs` liegen unter demselben Root-Layout mit
`lang="de"`. Der BHS-Inhalt ist mit `lang="bs"` ausgezeichnet (WCAG 3.1.2
erfüllt), das `<html>`-Element trägt aber weiterhin `de` (3.1.1 offen).

Für die einzelne Einstiegsseite ist das vertretbar. Sobald mehr BHS-Inhalte
entstehen — etwa „Porezna kafa“ mit eigenen Beiträgen — sollte umgestellt werden.

### Empfohlener Weg

Routengruppen mit getrennten Root-Layouts:

```
src/app/
├─ (de)/
│  ├─ layout.tsx        <html lang="de">
│  └─ …                 alle bestehenden Seiten
└─ (bs)/
   ├─ layout.tsx        <html lang="bs">
   └─ bhs/…
```

Die URL-Struktur bleibt unverändert — Routengruppen erscheinen nicht im Pfad.
Also **keine Weiterleitungen nötig und kein Verlust an Suchmaschinenwert**.

Zusätzlich ergänzen:

1. `hreflang`-Verweise zwischen den Sprachfassungen über `alternates.languages`
   in `src/lib/seo.ts`.
2. Einen Sprachumschalter in der Kopfzeile — erst dann sinnvoll, wenn es zu jeder
   deutschen Seite eine BHS-Entsprechung gibt. Ein Umschalter, der immer auf
   dieselbe Einstiegsseite führt, verwirrt mehr, als er hilft.
3. `openGraph.locale` je Fassung (bereits vorbereitet: `buildMetadata`
   akzeptiert `locale`).

### Was dabei nicht passieren darf

- **Rechtstexte maschinell übersetzen.** Impressum und Datenschutzerklärung
  bleiben deutsch und verbindlich. Auf `/bhs` steht das ausdrücklich.
- **Sprachvarianten mischen.** Eine Hausvariante pro Seite — derzeit bosnische
  Ijekavica.
- **Ungeprüfte Fachbegriffe veröffentlichen.** Das Glossar auf `/bhs` erklärt
  deutsche Behördenbegriffe. Eine falsche Erklärung ist schlechter als keine.
