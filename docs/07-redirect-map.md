# Redirect-Map

> Diese Datei wird erzeugt. Quelle: [`src/lib/legacy-urls.ts`](../src/lib/legacy-urls.ts).
> Nach Änderungen neu erzeugen: `node scripts/generate-redirect-map.mjs`

Umgesetzt in [`src/proxy.ts`](../src/proxy.ts), geprüft in
[`tests/legacy-urls.test.mjs`](../tests/legacy-urls.test.mjs).

## Vorgehen

| Fall | Antwort | Begründung |
| --- | --- | --- |
| Alt-URL mit inhaltlicher Entsprechung | **301** auf die neue Seite | Erhält den Wert der Adresse und führt Nutzer weiter |
| Demo-URL ohne Entsprechung | **410 Gone** | Sagt Suchmaschinen ausdrücklich, dass es dauerhaft entfernt ist; eine Weiterleitung auf Kanzleiinhalte wäre für Nutzer irreführend |
| Unbekannte URL | **404** mit Wegweisern | Kein Rateverhalten |

### Drei technische Punkte, die bewusst so gelöst sind

1. **Echter 301, kein 308.** `permanent: true` in `next.config.ts` erzeugt einen
   308. Fachlich gefordert ist ein 301. Deshalb liegen die Regeln im Proxy.
2. **Keine Ketten.** Alle Alt-URLs endeten auf einen Schrägstrich. Würde Next
   zuerst normalisieren, entstünde je Alt-URL eine Kette (308 → 301). Der Proxy
   löst `/ueber-uns/` in **einem** Schritt auf `/kanzlei` auf.
3. **Query bleibt erhalten.** `/blog/?utm_source=fb` → `/wissen?utm_source=fb`,
   damit Kampagnen-Links messbar bleiben.

### Beweislage

- **belegt** — URL im öffentlichen Suchindex mit Titel nachgewiesen
- **Auftraggeber** — ausdrücklich als Demo-Inhalt benannt
- **Muster** — typische Struktur der Vorlage; als 301 angelegt, weil eine
  Weiterleitung auf eine nie existierende URL unschädlich ist, ein 410 auf eine
  noch benötigte URL dagegen schädlich wäre

## 301 — dauerhafte Weiterleitungen (25)

| Alt-URL | Ziel | Beweislage | Begründung |
| --- | --- | --- | --- |
| `/ueber-uns` | `/kanzlei` | **belegt** | Alte Ueber-uns-Seite; inhaltliche Entsprechung ist die Kanzleiseite. |
| `/our-people` | `/kanzlei/team` | **belegt** | Englischer Demo-Slug mit deutschem Titel "Unser Team". Inhaltliche Entsprechung: Team. |
| `/unser-team` | `/kanzlei/team` | Muster | Moegliche deutsche Variante des Team-Slugs. |
| `/kontakt-2` | `/kontakt` | Muster | Typischer WordPress-Duplikat-Slug. |
| `/dienstleistungen` | `/leistungen` | Muster | Alternative Bezeichnung der Leistungsuebersicht. |
| `/services` | `/leistungen` | Muster | Englischer Template-Slug der Leistungsuebersicht. |
| `/steuerberatung` | `/leistungen` | Muster | Allgemeiner Bestandspfad zur Leistungsuebersicht. |
| `/steuerberatung-unternehmen` | `/unternehmen` | Muster | Unternehmensberatungsseite. |
| `/jahresabschluss` | `/unternehmen/jahresabschluss-und-steuererklaerungen` | Auftraggeber | Jahresabschluss war eine oeffentlich gelistete Leistung. |
| `/finanzbuchhaltung` | `/unternehmen/finanzbuchhaltung` | Auftraggeber | Finanzbuchhaltung war eine oeffentlich gelistete Leistung. |
| `/lohnbuchhaltung` | `/unternehmen/lohnbuchhaltung` | Auftraggeber | Lohnbuchhaltung war eine oeffentlich gelistete Leistung. |
| `/doppelbesteuerungsabkommen` | `/internationales-steuerrecht/doppelbesteuerungsabkommen` | Auftraggeber | DBA-Inhalt war oeffentlich vorhanden. |
| `/erbschaft-und-schenkungssteuer` | `/privatpersonen/erbschaft-und-schenkung` | Auftraggeber | Erbschaft-/Schenkungsteuer war oeffentlich gelistet. |
| `/erbschaftssteuer` | `/privatpersonen/erbschaft-und-schenkung` | Muster | Schreibvariante. |
| `/steuererklaerungen` | `/privatpersonen/einkommensteuer` | Auftraggeber | Steuererklaerungen waren oeffentlich gelistet. |
| `/steueroptimierung` | `/unternehmen/steuerplanung` | Auftraggeber | Steueroptimierung/Steuerplanung war oeffentlich gelistet. |
| `/umstrukturierung` | `/unternehmen/umstrukturierung-und-umwandlung` | Auftraggeber | Umstrukturierung war oeffentlich gelistet. |
| `/compliance-und-reporting` | `/internationales-steuerrecht/compliance-und-reporting` | Auftraggeber | Compliance/Reporting war oeffentlich gelistet. |
| `/impressum-2` | `/impressum` | Muster | WordPress-Duplikat. |
| `/datenschutzerklaerung` | `/datenschutz` | Muster | Alter Slug der Datenschutzerklaerung. |
| `/cookie-policy` | `/cookie-einstellungen` | Auftraggeber | Englische Cookie-Policy mit fehlerhafter Kontaktangabe wird ersetzt. |
| `/cookie-richtlinie` | `/cookie-einstellungen` | Muster | Alternative Bezeichnung. |
| `/blog` | `/wissen` | Muster | Blog-Uebersicht wird durch den Wissensbereich ersetzt. |
| `/news` | `/wissen` | Muster | News-Uebersicht wird durch den Wissensbereich ersetzt. |
| `/faq` | `/wissen/faq` | Muster | FAQ liegt jetzt im Wissensbereich. |

## 410 — dauerhaft entfernt (30)

| Alt-URL | Beweislage | Begründung |
| --- | --- | --- |
| `/careers` | **belegt** | Karriereseite einer erfundenen internationalen Beratung ("Beratung is seeking problem solvers ..."). |
| `/2023/07/27/expert-manager-machine-learning-ai-engineer` | **belegt** | Demo-Stellenausschreibung als Blogbeitrag (AI Engineer). |
| `/career` | Muster | Slug-Variante der Demo-Karriereseite. |
| `/karriere` | Auftraggeber | Deutsche Variante der Demo-Karriereseite. |
| `/jobs` | Muster | Demo-Stellenuebersicht. |
| `/job` | Muster | Demo-Stellen-Archiv. |
| `/vacancies` | Muster | Demo-Stellenuebersicht. |
| `/analyst` | Auftraggeber | Demo-Stellenseite Analyst. |
| `/it-support` | Auftraggeber | Demo-Stellenseite IT Support. |
| `/business-performance-manager` | Auftraggeber | Demo-Stellenseite Business Performance Manager. |
| `/financial-planning` | Auftraggeber | Demo-Leistung Financial Planning; keine Leistung der Kanzlei. |
| `/tax-and-estate-planning` | Auftraggeber | Demo-Leistung; nicht identisch mit der deutschen Erbschaft-/Schenkungsberatung. |
| `/investment-planning` | Auftraggeber | Demo-Leistung Anlageplanung. |
| `/retirement-planning` | Auftraggeber | Demo-Leistung Altersvorsorge. |
| `/education-planning` | Auftraggeber | Demo-Leistung Ausbildungsplanung. |
| `/portfolio-management` | Auftraggeber | Demo-Leistung Portfolioverwaltung; erlaubnispflichtige Fremdleistung. |
| `/asset-allocation` | Auftraggeber | Demo-Leistung Asset Allocation. |
| `/risk-management` | Auftraggeber | Demo-Leistung Risk Management. |
| `/wealth-preservation` | Auftraggeber | Demo-Leistung Wealth Preservation. |
| `/what-we-re-thinking` | Auftraggeber | Demo-Rubrik "WHAT WE\ |
| `/what-were-thinking` | Auftraggeber | Slug-Variante derselben Rubrik. |
| `/adapting-to-the-digital-era` | Auftraggeber | Generischer Demo-Artikel. |
| `/category/financial-servies` | Auftraggeber | Falsch geschriebene Demo-Taxonomie ("Financial Servies"). |
| `/tag/financial-servies` | Auftraggeber | Falsch geschriebene Demo-Taxonomie als Tag. |
| `/category/uncategorized` | Muster | WordPress-Standardkategorie ohne Inhalt. |
| `/elementor-hf` | Auftraggeber | Elementor-Header/Footer-Templates als oeffentlicher Post-Type. |
| `/elementor_library` | Auftraggeber | Elementor-Vorlagenbibliothek als oeffentlicher Post-Type. |
| `/team-member` | Muster | Demo-Custom-Post-Type des Templates. |
| `/testimonial` | Muster | Demo-Testimonials des Templates. |
| `/portfolio` | Muster | Demo-Portfolio-Post-Type. |

## 410 — ganze Bereiche (7)

| Präfix | Beweislage | Begründung |
| --- | --- | --- |
| `/careers/*` | **belegt** | Alle Unterseiten der Demo-Karrieresektion. |
| `/jobs/*` | Muster | Alle Demo-Stellenseiten. |
| `/job/*` | Muster | Alle Demo-Stellenseiten. |
| `/elementor_library/*` | Auftraggeber | Alle Elementor-Vorlagen. |
| `/elementor-hf/*` | Auftraggeber | Alle Elementor-Header/Footer. |
| `/team-member/*` | Muster | Alle Demo-Team-Eintraege. |
| `/testimonial/*` | Muster | Alle Demo-Testimonials. |

## Zusammenfassung

| | belegt | Auftraggeber | Muster | Summe |
| --- | --- | --- | --- | --- |
| 301 | 2 | 10 | 13 | 25 |
| 410 | 2 | 20 | 8 | 30 |
| 410-Bereiche | 1 | 2 | 4 | 7 |

## Noch zu tun

Die Liste ist aus dem Suchindex und den Angaben des Auftraggebers
rekonstruiert. Der vollständige Crawl der alten Website stand in der
Bauumgebung nicht zur Verfügung (siehe `docs/01-audit.md`, Abschnitt 0).

**Vor dem Start bitte ausführen:**

```bash
TARGET=https://steuerberaterin-hodzic.de npm run audit:crawl
```

Danach `audit-output/inventory.csv` gegen diese Tabelle abgleichen. Für jede
dort gefundene, hier nicht aufgeführte URL entscheiden:

1. Inhaltliche Entsprechung vorhanden → Eintrag in `legacyRedirects`.
2. Demo-Inhalt → Eintrag in `legacyGone`.
3. Weder noch → 404 belassen.

Anschließend `npm test` ausführen: Die Tests prüfen auf Selbstverweise,
doppelte Quellen, Ketten und Überschneidungen zwischen 301 und 410.

## Prüfung nach dem Start

```bash
for p in /ueber-uns/ /our-people/ /careers/ /portfolio-management/; do
  curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" "https://steuerberaterin-hodzic.de$p"
done
```

Erwartet: `301` mit Ziel für die ersten beiden, `410` ohne Ziel für die letzten
beiden.
