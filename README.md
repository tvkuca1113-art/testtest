# Kanzlei Jasmina Hodzic — Website

Neuaufbau der Website der Steuerkanzlei Jasmina Hodzic, München.
Next.js 16 (App Router), TypeScript (strict), keine Fremdressourcen zur Laufzeit.

**Markenidee:** Von Komplexität zu Klarheit
**Positionierung:** Komplexe Steuern. Klare Entscheidungen.
**Signatur:** Verständlich erklärt. Vorausschauend begleitet.

---

## Wichtig vor der Veröffentlichung

```bash
npm run launch:check
```

Der Befehl meldet alle Startblocker. Aktuell sind fünf offen — vier fehlende
Pflichtangaben im Impressum und die Zustellung des Kontaktformulars. Die Website
darf nicht online gehen, solange diese Punkte bestehen.

Alle inhaltlichen Aussagen, die noch nicht bestätigt sind, werden **nicht
ausgeliefert**. Es gibt keine Platzhalter und keine abgeschwächten
Formulierungen — die Aussage fehlt vollständig, bis sie freigegeben ist. Die
vollständige Liste steht in [`docs/08-bestaetigen-checklist.md`](docs/08-bestaetigen-checklist.md).

---

## Schnellstart

```bash
npm install
cp .env.example .env.local     # NEXT_PUBLIC_SITE_URL anpassen
npm run dev                    # http://localhost:3000
```

Prüfläufe:

```bash
npm run check          # Typen, Lint, Tests
npm run build          # Produktionsbuild
npm run launch:check   # Startbereitschaft
```

QA gegen den laufenden Server:

```bash
npm run build && npm run start
BASE=http://localhost:3000 npm run audit:links
```

Audit der alten Website (nur in einer Umgebung mit Netzzugang):

```bash
TARGET=https://steuerberaterin-hodzic.de npm run audit:crawl
```

---

## Aufbau

```
src/
├─ app/                    Routen (App Router), 47 statisch vorgebaute Seiten
│  ├─ api/anfrage/         Formularendpunkt (serverseitig)
│  ├─ (Bereiche)/          unternehmen, privatpersonen, internationales-…
│  ├─ kanzlei/, wissen/    Kanzlei- und Wissensbereich
│  ├─ bhs/                 BHS-Landingpage (noindex bis zur Freigabe)
│  ├─ robots.ts            robots.txt
│  └─ sitemap.ts           sitemap.xml, aus dem Inhalt erzeugt
├─ assets/fonts/           4 woff2-Dateien, selbst gehostet (OFL)
├─ components/
│  ├─ ui/                  Button, Section, Card, Faq, Process, Quote, …
│  ├─ layout/              Header, Footer, MobileCta
│  ├─ home/                Hero, Signatur-Interaktion, Navigator
│  ├─ service/             Vorlage der Leistungsseiten, Hub-Ansicht
│  ├─ contact/             Kontaktformular
│  └─ consent/             Einwilligung, Cookie-Einstellungen, Analytics
├─ content/                Redaktioneller Inhalt, getrennt vom Code
│  ├─ site.ts              Stammdaten + Freigabe-Register
│  ├─ services/            16 Leistungsseiten + 3 Bereichsseiten
│  └─ …                    Startseite, Kanzlei, Wissen, FAQ, Recht, BHS
├─ lib/                    SEO, JSON-LD, Formular, Einwilligung, Alt-URLs
├─ styles/                 tokens.css (Designsystem), base.css
└─ proxy.ts                301 für Alt-URLs, 410 für Demo-URLs
```

### Zwei Grundregeln

1. **Inhalt steht nie im Code.** Alle Texte liegen in `src/content/`. Wer Texte
   ändert, muss keine Komponente anfassen.
2. **Unbelegtes wird nicht ausgeliefert.** Aussagen hängen an
   `confirmations` in `src/content/site.ts`. Steht ein Eintrag auf `false`,
   rendert die betreffende Stelle nichts.

Zur Abnahme lässt sich der zweite Punkt umschalten:

```bash
NEXT_PUBLIC_SHOW_REVIEW_MARKERS=true npm run dev
```

Dann erscheint an jeder betroffenen Stelle sichtbar `[BESTÄTIGEN]` mit dem
Wortlaut, der nach Freigabe erscheinen würde. **Niemals in der Produktion
setzen** — `launch:check` meldet das als Startblocker.

---

## Technische Entscheidungen

| Bereich | Entscheidung | Begründung |
| --- | --- | --- |
| Rendering | statisch vorgebaut | 47 von 47 Seiten; kein Server nötig außer für den Formularendpunkt |
| CSS | Design-Tokens + CSS Modules | kein Utility-Framework, dadurch keine erkennbare Vorlagen-Anmutung |
| Schriften | selbst gehostet über `next/font/local` | keine Verbindung zu Google; metrisch angepasste Ersatzschrift gegen Layout-Shift |
| Signatur-Interaktion | reines CSS (`animation-timeline`) | kein JavaScript, keine Animationsbibliothek |
| Akkordeons | `<details>`/`<summary>` | funktioniert ohne JavaScript, von Screenreadern korrekt angekündigt |
| Einwilligung | eigene Umsetzung | kein Consent-Dienst; ohne Analytics erscheint gar kein Banner |
| Karte | Textadresse + Link | kein iframe, keine Datenübertragung ohne Klick |
| Inhalt | typisierte Dateien | versionierbar, überprüfbar; Migrationspfad in `docs/18-cms-migration.md` |
| Alt-URLs | `src/proxy.ts` | echter 301 statt 308, keine Weiterleitungsketten |

### Was bewusst fehlt

Keine Testimonials, keine Bewertungen, keine Zähler („10+ Jahre“, „200+
Mandanten“, „7+ Experten“), keine Teamprofile, keine Produktnamen, keine
Sprachversprechen. All das war auf der alten Website teilweise vorhanden, ist
aber unbelegt. Es erscheint erst nach schriftlicher Bestätigung.

---

## Umgebungsvariablen

Siehe [`.env.example`](.env.example). Die wichtigsten:

| Variable | Zweck |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Basis für Canonicals, Sitemap, JSON-LD |
| `MAIL_TRANSPORT` | `log` (Standard), `webhook` oder `smtp` |
| `MAIL_TO` | Empfänger der Formularanfragen |
| `NEXT_PUBLIC_SHOW_REVIEW_MARKERS` | Freigabe-Marker (nur Staging) |
| `NEXT_PUBLIC_ANALYTICS_*` | optional, selbst gehostete Messung |

`MAIL_TRANSPORT=smtp` benötigt zusätzlich `npm i nodemailer` — das Paket wird
erst zur Laufzeit geladen und ist absichtlich keine feste Abhängigkeit.

---

## Dokumentation

| Datei | Inhalt |
| --- | --- |
| [01-audit.md](docs/01-audit.md) | Audit der alten Website, P0–P2 |
| [02-strategie.md](docs/02-strategie.md) | Positionierung, Zielgruppen, Tonalität |
| [03-design-system.md](docs/03-design-system.md) | Farbe, Typografie, Raster, Motion, Kontrastnachweise |
| [04-inhalte-pflegen.md](docs/04-inhalte-pflegen.md) | Redaktionsanleitung |
| [05-seo.md](docs/05-seo.md) | Keyword-Zuordnung je Seite, Checkliste |
| [06-search-console.md](docs/06-search-console.md) | Search Console und Bing, Schritt für Schritt |
| [07-redirect-map.md](docs/07-redirect-map.md) | Alt-URL → Ziel, mit Beweislage |
| [08-bestaetigen-checklist.md](docs/08-bestaetigen-checklist.md) | Was die Kanzlei bestätigen muss |
| [09-rechtliche-pruefung.md](docs/09-rechtliche-pruefung.md) | Vorlage für die juristische Abnahme |
| [10-barrierefreiheit-qa.md](docs/10-barrierefreiheit-qa.md) | Testplan und Ergebnisse |
| [11-performance.md](docs/11-performance.md) | Budgets und Messpunkte |
| [12-bildkonzept.md](docs/12-bildkonzept.md) | Shotlist und Bildspezifikation |
| [13-analytics-plan.md](docs/13-analytics-plan.md) | Ereignisse und Auswertung |
| [14-dienste-inventar.md](docs/14-dienste-inventar.md) | Drittanbieter (aktuell: keine) |
| [15-launch-checkliste.md](docs/15-launch-checkliste.md) | Ablauf am Starttag |
| [16-30-tage-plan.md](docs/16-30-tage-plan.md) | Messplan nach dem Start |
| [17-deployment.md](docs/17-deployment.md) | Hosting und Auslieferung |
| [18-cms-migration.md](docs/18-cms-migration.md) | Weg zu einem CMS und zu Mehrsprachigkeit |
| [qa-bericht.md](docs/qa-bericht.md) | Ergebnisse der Phase-6-Prüfungen |

---

## Lizenzen

Schriften unter SIL Open Font License 1.1:
[Source Serif 4](public/fonts/LICENSE-source-serif-4.txt),
[Manrope](public/fonts/LICENSE-manrope.txt).
Inhalte und Gestaltung: © Kanzlei Jasmina Hodzic.
