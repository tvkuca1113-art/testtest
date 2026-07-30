# Phase 6 — QA-Bericht

Alle Angaben sind gemessen, nicht geschätzt. Reproduzierbar mit:

```bash
npm run check                              # Typen, Lint, 29 Tests
npm run build && npm run start
BASE=http://localhost:3000 npm run audit:links
npm run launch:check
```

---

## 1. Automatisierte Prüfungen

| Prüfung | Ergebnis |
| --- | --- |
| `tsc --noEmit` (strict, `noUncheckedIndexedAccess`) | ✔ 0 Fehler |
| `eslint .` | ✔ 0 Fehler, 0 Warnungen |
| `node --test` | ✔ 29 von 29 bestanden |
| `next build` | ✔ 47 von 47 Routen statisch vorgebaut |

Testabdeckung: Alt-URL-Regeln (Selbstverweise, Ketten, Überschneidungen),
Erkennung sensibler Daten, E-Mail-Prüfung, Inhaltsintegrität (verbotene
Formulierungen, Platzhalter, Stammdaten, Freigabestand, Titel- und
Description-Längen, Eindeutigkeit, Struktur der Leistungsseiten).

**Zwei echte Fehler wurden von den Tests gefunden und behoben:**

1. **Falsche Telefonnummer in `tel:`-Links.** Hinterlegt war
   `+498954199094` (12 Ziffern), richtig ist `+4989541990940` (13). Jeder
   Anrufversuch vom Mobiltelefon wäre gescheitert. Ein Test vergleicht jetzt
   Anzeigeform und E.164-Form ziffernweise.
2. **IBAN-Erkennung griff nicht** bei zusammenhängender Schreibweise. Ursache:
   Die Normalisierung verband auch gewöhnliche Wörter und zerstörte damit die
   Worterkennung. Neu gelöst über ein Muster mit optionalen Leerzeichen.

---

## 2. Crawl der eigenen Website

41 Seiten gecrawlt, jeder interne Link verfolgt.

```
Hinweise
  · sitemap.xml: 38 URLs
  · Geprüfte Seiten: 41
  · noindex: /cookie-einstellungen

Keine Probleme gefunden.
```

Geprüft wurde je Seite: Statuscode, genau eine H1, lückenlose
Überschriftenfolge, doppelte IDs, `alt`-Attribute, Titel- und
Description-Länge und -Eindeutigkeit, selbstbezüglicher Canonical, Abgleich
zwischen `noindex` und Sitemap, Orphans, externe Ressourcen, iframes,
Tracking-Code, Google-Fonts-Verweise, Demo-Begriffe, `lang`-Attribut.

### Was der Lauf vorher gefunden hat

| Befund | Anzahl | Behandlung |
| --- | --- | --- |
| SEO-Titel über 65 Zeichen | 12 | gekürzt |
| Sprung H1 → H3 auf Übersichtsseiten | 5 | Kartenüberschriften auf die passende Ebene gesetzt |
| „Externe Ressource“ | 39 | Fehlalarm des Prüfers — `rel=canonical` lädt nichts; Prüfer korrigiert |

---

## 3. Alt-URLs

| Prüfung | Ergebnis |
| --- | --- |
| `/ueber-uns` → `/kanzlei` | ✔ **301**, ein Sprung |
| `/ueber-uns/` (mit Schrägstrich) → `/kanzlei` | ✔ **301**, ein Sprung, keine Kette |
| `/our-people/` → `/kanzlei/team` | ✔ 301 |
| `/blog/?utm_source=fb` → `/wissen?utm_source=fb` | ✔ 301, Query erhalten |
| `/careers`, `/careers/` | ✔ **410** |
| `/portfolio-management/` | ✔ 410 |
| `/category/financial-servies/` | ✔ 410 |
| `/2023/07/27/expert-manager-…` | ✔ 410 |
| `/elementor_library/foo` | ✔ 410 |
| `/kanzlei/` → `/kanzlei` | ✔ 301 (allgemeine Normalisierung) |
| `/gibt-es-nicht` | ✔ 404 mit Wegweisern |

Die 410-Antwort ist eine lesbare Seite mit `noindex` und Wegen zurück in die
Website — nicht eine leere Fehlermeldung.

---

## 4. Formular (Endpunkt live geprüft)

| Fall | Erwartet | Gemessen |
| --- | --- | --- |
| Gültige Anfrage | 200 | ✔ `200 {"ok":true}` |
| Einverständnis fehlt | 422 mit Feldfehler | ✔ Feldfehler `datenschutz` |
| Steuer-ID im Text | 422 mit Erklärung | ✔ Hinweis, Anfrage abgewiesen |
| Unsichtbares Feld gefüllt | 200 ohne Zustellung | ✔ „ok“ ohne Hinweis auf den Grund |
| Zu schnell abgesendet (< 2,5 s) | 200 ohne Zustellung | ✔ ebenso |
| Fremde Herkunft | 403 | ✔ 403 |
| `GET` auf den Endpunkt | 405 | ✔ 405 |
| Sechste Anfrage im Zeitfenster | 429 | ✔ 429 mit `Retry-After` |

Weitere geprüfte Eigenschaften: kein Dateifeld, kein `enctype`, keine Felder für
Steuernummer, IBAN, Geburtsdatum oder Sozialversicherungsnummer (Test).
Fehlerübersicht mit `role="alert"`, erhält den Fokus, verlinkt je Fehler auf das
Feld.

---

## 5. Datenschutz und Fremdinhalte

| Prüfung | Ergebnis |
| --- | --- |
| Externe Hosts in geladenen Ressourcen | ✔ keine |
| `<iframe>` | ✔ keine |
| Google Fonts | ✔ keine Verweise |
| Google Analytics / Tag Manager / Meta-Pixel | ✔ nicht vorhanden |
| Skripte vor Einwilligung | ✔ keine (ohne Konfiguration wird gar kein Analytics ausgeliefert und kein Banner gezeigt) |
| Cookies vor Entscheidung | ✔ keine; die Auswahl liegt im lokalen Speicher, nicht in einem Cookie |
| Karte | ✔ kein Embed, Adresse plus Link |
| Social Media | ✔ einfache Links, kein Embed |
| Sicherheitskopfzeilen | ✔ CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`, COOP/CORP |

Einwilligungsverhalten: Ist keine Reichweitenmessung konfiguriert, erscheint
**kein** Einwilligungshinweis — es gibt nichts einzuwilligen. Wird eine
konfiguriert, erscheint der Hinweis; das Skript wird erst nach Einwilligung
erzeugt und beim Widerruf wieder entfernt.

---

## 6. Geschwindigkeit (gemessen)

Startseite, Produktionsbuild, komprimiert:

| Ressource | Größe (gzip) |
| --- | --- |
| HTML | 25,9 KB |
| CSS (3 Dateien) | 12,6 KB |
| JavaScript beim ersten Laden (9 Dateien) | **191,2 KB** |
| Schrift Manrope latin (vorgeladen) | 24,8 KB |
| Schrift Source Serif 4 latin (vorgeladen) | 50,8 KB |
| Bilder | 0 — es sind noch keine Aufnahmen freigegeben |
| **Summe erster Aufruf** | **≈ 305 KB** |

### Eine Optimierung, die aus der Messung entstand

Die Kontaktseite lud eine Validierungsbibliothek mit **299 KB unkomprimiert**,
allein für die Vorprüfung im Browser. Sie wurde durch eine eigene, getestete
Prüffunktion ersetzt, die auf Server und Client dieselbe ist. Die Abhängigkeit
ist aus dem Projekt entfernt.

### Voraussetzungen für die Kernwerte

| Wert | Ziel | Bewertung |
| --- | --- | --- |
| LCP | < 2,5 s | Größtes Element ist Text in vorgeladener Schrift, statisch ausgeliefert. Gut erreichbar. |
| CLS | < 0,1 | Schriften mit metrisch angepasster Ersatzschrift; keine Bilder ohne Maße; Signatur-Interaktion wirkt nur auf `transform`/`opacity`. |
| INP | < 200 ms | Kein Fremdskript, wenig Client-Code. Die Signatur-Interaktion läuft ohne JavaScript. |

**Ehrliche Einschränkung:** Ein Lighthouse-Lauf war in der Bauumgebung nicht
möglich — es fehlt ein steuerbarer Browser. Die Zahlen oben sind echte
Transfermessungen, keine Lighthouse-Punktzahl. Der Lauf gehört in die
Startcheckliste (`docs/15`, Punkt 8). Eine Punktzahl von 95–100 zu behaupten,
ohne gemessen zu haben, wäre unseriös.

---

## 7. Zugänglichkeit

Automatisiert geprüft: eine H1 je Seite, lückenlose Überschriftenfolge, keine
doppelten IDs, `lang` gesetzt, kein Bild ohne `alt`.

Strukturell umgesetzt und im Code überprüfbar: Sprunglink als erstes
fokussierbares Element; **ein** `<nav>` im DOM (der mobile Dialog ist dasselbe
Element, per CSS umgeformt — keine doppelte, versteckte Navigation); Fokusfalle
und Escape im mobilen Dialog mit Rückfokus auf die Schaltfläche; Akkordeons als
`<details>`/`<summary>`; sichtbare Beschriftungen; Fehlerübersicht mit Fokus;
Zielflächen ab 44 px; Kontraste rechnerisch belegt (`docs/03`, Abschnitt 1);
`prefers-reduced-motion` berücksichtigt; `forced-colors` behandelt.

Vollständiger Testplan mit Status: `docs/10-barrierefreiheit-qa.md`.

**Offen:** Prüfung mit echtem Screenreader (VoiceOver/NVDA) und mit
Tastatur an einem echten Gerät. Beides braucht menschliche Bedienung.

---

## 8. Inhalt

| Prüfung | Ergebnis |
| --- | --- |
| Demo-Inhalte | ✔ keine — Neuaufbau ohne Übernahme; Begriffssuche im QA-Lauf ohne Treffer |
| `{title}`, Lorem ipsum, TODO | ✔ keine (Test) |
| Verbotene Werbeformeln | ✔ keine (Test; verneinte Nennungen wie „keine garantierte Rechtssicherheit“ sind ausdrücklich erlaubt) |
| Unbelegte Zähler | ✔ keine |
| Erfundene Bewertungen | ✔ keine |
| Falsche Cookie-Kontaktangabe | ✔ entfernt, Rückkehr per Test verhindert |
| Adressen einheitlich | ✔ eine Quelle; Appenzeller Straße per Test ausgeschlossen |
| Alle Seiten mit Handlungsaufforderung | ✔ geprüft |
| Deutsche Rechtschreibung, Umlaute, Anführungszeichen | ✔ durchgesehen; „…“ im Fließtext, korrekte Gedankenstriche |
| BHS einheitliche Variante | ✔ durchgehend Ijekavica; **fachliche Durchsicht steht aus** (`docs/08`, B4) |

---

## 9. Startbereitschaft

```
Startblocker (5)
  ✗ Impressum: Zuständige Kammer fehlt
  ✗ Impressum: Zuständige Aufsichtsbehörde fehlt
  ✗ Impressum: Berufshaftpflichtversicherung fehlt
  ✗ Impressum: Umsatzsteuer-Identifikationsnummer fehlt
  ✗ MAIL_TRANSPORT ist "log" — Anfragen erreichen die Kanzlei nicht

Offen: 24 von 24 inhaltlichen Freigaben
Nicht indexiert: /bhs, /unternehmen-gruenden, /wissen/porezna-kafa,
                 /cookie-einstellungen
```

Diese fünf Punkte sind **keine Mängel der Umsetzung**, sondern Angaben, die nur
die Kanzlei liefern kann. Sie sind absichtlich als harte Blocker gesetzt, damit
die Website nicht mit unvollständigen Pflichtangaben oder mit einer stillen
Formularzustellung online geht.

---

## 10. Was nicht geprüft werden konnte

| Punkt | Grund | Wo es nachzuholen ist |
| --- | --- | --- |
| Crawl der alten Website | Egress-Richtlinie der Bauumgebung (403 beim CONNECT) | `npm run audit:crawl`, `docs/15` Punkt 2 |
| Lighthouse-Punktzahl | kein steuerbarer Browser | `docs/15` Punkt 8 |
| Screenreader (VoiceOver/NVDA) | menschliche Bedienung nötig | `docs/10` |
| Darstellung in echten Browsern (Safari, Firefox, Chrome) | dito | `docs/15` Punkt 7 |
| Zustellung echter E-Mails | keine Zugangsdaten | `docs/15` Punkt 5 |
| Juristische Abnahme der Rechtstexte | Fachvorbehalt | `docs/09` |
| BHS-Fachdurchsicht | Muttersprache mit Steuerkenntnis nötig | `docs/08` B4 |

Alles Übrige ist geprüft und mit Ergebnis dokumentiert.
