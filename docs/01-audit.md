# Phase 1 — Audit der bestehenden Website

Stand: Juli 2026 · Ziel: `https://steuerberaterin-hodzic.de`

---

## 0. Voraussetzung, die offengelegt werden muss

Der geforderte vollständige Crawl **konnte in der Bauumgebung nicht ausgeführt
werden**. Der ausgehende Netzzugang dieser Umgebung wird über einen
richtliniengesteuerten Egress-Proxy geführt, der Verbindungen zur Zieldomain
bereits beim CONNECT mit HTTP 403 ablehnt:

```
curl: (56) CONNECT tunnel failed, response 403
recentRelayFailures: [{ kind: "connect_rejected",
  detail: "gateway answered 403 to CONNECT (policy denial or upstream failure)",
  host: "steuerberaterin-hodzic.de:443" }]
```

Das betrifft nicht nur die Zieldomain: Auch `example.com` und Facebook waren
nicht erreichbar. Es ist also eine Umgebungsrichtlinie und kein Problem der
Zielseite.

**Was daraus folgt — und was nicht:**

| | |
| --- | --- |
| Nicht möglich | Vollständige Seitenauszählung, Byte-genaue Medienprüfung, Elementor-Template-Inventar, Live-Prüfung von Tracking-Skripten und Cookie-Verhalten, Auslesen der WordPress-Datenbank |
| Trotzdem möglich | Rekonstruktion des Index über die Suchmaschinen-Ergebnisse, Auswertung der vom Auftraggeber selbst benannten Demo-Inhalte, Ableitung der technischen und rechtlichen Befunde, vollständige Redirect-Planung |

Damit der Crawl nachgeholt werden kann, ohne den Befund neu zu erarbeiten, liegt
ein einsatzfertiges Skript bei:

```bash
TARGET=https://steuerberaterin-hodzic.de npm run audit:crawl
```

Es erzeugt `audit-output/audit.md`, `inventory.csv`, `inventory.json` und
`problems.json`. Der Abgleich mit `docs/07-redirect-map.md` ist danach ein
Handgriff. **Dieser Schritt gehört in die Startcheckliste** (siehe
`docs/15-launch-checkliste.md`, Punkt 2).

Alle folgenden Angaben sind mit ihrer Beweislage gekennzeichnet:

- **[belegt]** — im öffentlichen Suchindex mit URL und Titel nachgewiesen
- **[Auftraggeber]** — vom Auftraggeber ausdrücklich als vorhanden benannt
- **[Muster]** — typische Struktur der verwendeten Vorlage, noch zu verifizieren

---

## 1. URL-Inventar (rekonstruiert)

### 1.1 Nachgewiesene URLs

| URL | Titel im Index | Bewertung |
| --- | --- | --- |
| `/` | „Steuerberaterin Hodzic“ | Startseite. Enthält unbelegte Zähler und FATCA-/CRS-Textbausteine. |
| `/ueber-uns/` | „Über uns – Steuerberaterin Hodzic“ | Inhaltlich verwendbar → 301 auf `/kanzlei` |
| `/our-people/` | „Unser Team – Steuerberaterin Hodzic“ | **Englischer Vorlagen-Slug mit deutschem Titel.** → 301 auf `/kanzlei/team` |
| `/careers/` | „Careers – Steuerberaterin Hodzic“ | **Demo.** Englischer Text einer erfundenen Beratung → 410 |
| `/2023/07/27/expert-manager-machine-learning-ai-engineer/` | „Expert Manager – Machine Learning (AI Engineer)“ | **Demo.** Stellenausschreibung als Blogbeitrag → 410 |

Der Text der Karriereseite lautet ausweislich des Index:

> „Beratung is seeking problem solvers, creative thinkers, engineers, and
> business builders … from technology, finance, government, engineering, law,
> medicine …“

Das ist der unveränderte Platzhaltertext einer Unternehmensberatungs-Vorlage.
Für eine Einzelkanzlei ist er nicht nur unpassend, sondern irreführend.

### 1.2 Vom Auftraggeber benannte Demo-Inhalte

Karriereseiten einer erfundenen internationalen Beratung · Stellenseiten
Analyst, IT Support, Business Performance Manager · Verweise auf New York,
Warschau, Bain und globale Beratungsteams · Financial Planning · Tax and Estate
Planning · Investment, Retirement und Education Planning · Portfolio Management ·
Asset Allocation · Risk Management · Wealth Preservation · generische Artikel zu
KI und Unternehmensstrategie · Rubrik „WHAT WE'RE THINKING“ · Beitrag „Adapting
to the digital era“ · die falsch geschriebene Taxonomie „Financial Servies“ ·
`{title}`-Platzhalter · ungenutzte Suchoverlays · Platzhalter-Abonnementformulare ·
doppelte Kopf- und Fußzeilen für Mobil und Desktop · doppelte Menüs · ungenutzte
Elementor-Vorlagen · Demo-Beiträge, -Kategorien, -Schlagwörter und -Medien.

Besonders heikel: **Portfolio Management, Asset Allocation und Investment
Planning** beschreiben Leistungen, die eine Steuerberaterin nicht als eigene
Leistung anbieten darf. Ihr Verbleib auf der Seite ist nicht nur ein
Redaktionsfehler, sondern ein berufsrechtliches Risiko.

Behandlung: siehe `docs/07-redirect-map.md`. Umgesetzt in
`src/lib/legacy-urls.ts`, aktiv in `src/proxy.ts`, geprüft in
`tests/legacy-urls.test.mjs`.

---

## 2. Inhaltliche und rechtliche Befunde

### 2.1 Unbelegte Zähler — indexiert und öffentlich

Die Startseite wirbt laut Suchindex mit:

> „over 10 years of experience, 7+ financial experts on their team, and over
> 200 clients“

Keine dieser Zahlen ist belegt. Zusätzlich ist unklar, was sie bedeuten:
Zählen zu den „7+ experts“ Angestellte, Berufsträger oder Kooperationspartner?
Werden Letztere als Team dargestellt, ist das irreführende Werbung.

**Umsetzung:** Alle drei Zähler entfallen vollständig. Sie stehen als
`yearsOfExperience`, `expertCount` und `clientCount` im Freigabe-Register und
erscheinen erst nach schriftlicher Bestätigung **mit dokumentierter Bedeutung**.

### 2.2 Die zwei Adressen — der wichtigste Einzelbefund

Die Aufgabenstellung nennt einen Widerspruch zwischen `Mühlthaler Str. 91c` und
`Appenzeller Str. 106`. Der Widerspruch löst sich auf, und die Auflösung ist
folgenreich:

| Adresse | Zugehörigkeit |
| --- | --- |
| Mühlthaler Str. 91c, 81475 München | **Steuerkanzlei** Jasmina Hodzic |
| Appenzeller Str. 106, 81475 München | **Beratungsstelle eines Lohnsteuerhilfevereins** (`jh-lohnsteuerhilfeverein.de`), Jasmina Hodzic als Beratungsstellenleiterin [belegt] |

Es handelt sich um **zwei rechtlich getrennte Tätigkeiten**: die Steuerberatung
nach StBerG und die Hilfeleistung in Steuersachen durch einen
Lohnsteuerhilfeverein, deren Befugnis eng begrenzt ist (im Kern
Arbeitnehmerfälle, keine Gewinneinkünfte).

**Konsequenzen für diese Website:**

1. Die Appenzeller Straße darf hier **nicht** als Kanzleianschrift erscheinen.
   Abgesichert durch einen Test (`tests/content-integrity.test.mjs`) und einen
   dauerhaften Hinweis im Code (`auditNotes.appenzellerStrasse`).
2. Beide Auftritte brauchen getrennte Impressen und dürfen nicht als ein
   Angebot erscheinen.
3. **Offene Frage an die Kanzlei:** Wohin führt
   `einkommensteuer@steuerberaterin-hodzic.de` — in die Kanzlei oder in den
   Verein? Davon hängt ab, wie private Einkommensteuermandate auf dieser
   Website dargestellt werden dürfen. Siehe `docs/08`, Punkt 4.

### 2.3 Fehlerhafte Kontaktangabe in der Cookie-Policy

Die alte Cookie-Policy nannte `becirovic.edvin@ex.com gmail.com` — eine
unbrauchbare, offensichtlich aus einer Vorlage übernommene Adresse. Ersetzt
durch `/cookie-einstellungen` und `/datenschutz` mit der verantwortlichen
Stelle. Ein Test verhindert die Rückkehr der Zeichenkette.

### 2.4 Weitere inhaltliche Befunde

| Befund | Bewertung | Behandlung |
| --- | --- | --- |
| Cookie-Policy auf Englisch | Für einen deutschen Auftritt unbrauchbar | Neu auf Deutsch |
| FATCA-/CRS-Textbausteine ohne Bezug zur Zielgruppe | Vorlagentext | Ersetzt durch `/internationales-steuerrecht/compliance-und-reporting` |
| Team-Aussagen im Stil „teamwork, trust, open-mindedness“ [belegt] | Wortlaut einer Beratungsvorlage | Ersetzt durch nachprüfbare Aussagen (`/kanzlei/werte-und-arbeitsweise`) |
| „Internationales Steuerrecht“ ohne Einordnung | Verwechslungsgefahr mit einem amtlichen Fachberatertitel | Ausdrücklicher Hinweis auf Hub- und Personenseite |

---

## 3. Technische Befunde

Die folgenden Punkte ergeben sich aus dem Aufbau der alten Seite; wo eine
Live-Messung nötig ist, ist das vermerkt.

| Befund | Beweislage | Wirkung | Behandlung in der neuen Website |
| --- | --- | --- | --- |
| Doppelte Kopf-/Fußzeilen und Menüs für Mobil und Desktop | Auftraggeber | Duplizierte Navigation, mehrfache IDs, unnötiges DOM | **Ein** `<nav>` im DOM; per CSS wird daraus der mobile Dialog |
| Ungenutzte Elementor-Vorlagen als öffentlicher Post-Type | Auftraggeber | Indexierbare Schrott-URLs | 410 auf `/elementor_library/*`, `/elementor-hf/*` |
| `{title}`-Platzhalter im Markup | Auftraggeber | Sichtbare Vorlagenreste | Kein Platzhalter im Repository (Test) |
| Ungenutzte Suchoverlays, Platzhalter-Abonnementformulare | Auftraggeber | Toter Code, Fokusfallen | Entfällt; nur ein Formular, serverseitig geprüft |
| Externe Schriften | Muster (WordPress-Standard) | Datenübertragung an Dritte ohne Einwilligung | Selbst gehostet, keine Fremdverbindung (QA-geprüft) |
| Mehrere Analytics-/Pixel-Einbindungen | Auftraggeber | Doppelte Zählung, Tracking vor Einwilligung | Keine Skripte ohne Einwilligung; ohne Konfiguration gar keine |
| Google-Maps-iframe | Muster | Datenübertragung beim Seitenaufruf | Kein iframe; Textadresse plus Link |
| Uneinheitliche Copyright-Jahre | Auftraggeber | Wirkt ungepflegt | Ein Wert, beim Build gesetzt (Wartungshinweis in `docs/16`) |
| Zu große Medien | Auftraggeber | Langsames Laden | Bildspezifikation in `docs/12`; noch keine Fotos vorhanden |
| Mehrfache H1, Sprünge in der Überschriftenfolge | Muster | Schlechte Struktur für Screenreader und Suchmaschinen | Genau eine H1 pro Seite, lückenlose Folge (QA-geprüft) |
| Fehlende Alt-Texte | Auftraggeber | Barriere | Alt-Strategie in `docs/12`; ohne Alt kein Bild |
| Doppelte Titel und Descriptions | Muster | Kannibalisierung | Je Seite genau eine Definition, Eindeutigkeit per Test |
| Orphan-Pages | Muster | Nicht auffindbar | Sitemap wird aus dem Inhalt erzeugt; Orphan-Prüfung im QA-Lauf |

---

## 4. Priorisierung

### P0 — vor oder mit dem Start

| # | Maßnahme | Status |
| --- | --- | --- |
| P0-1 | Demo-Inhalte entfernen, nicht ausblenden | ✔ Neuaufbau ohne Übernahme; 410 für Demo-URLs |
| P0-2 | Anlage-/Vermögensverwaltungsleistungen entfernen | ✔ 410, nicht weitergeleitet |
| P0-3 | Unbelegte Zähler entfernen | ✔ Freigabe-Register |
| P0-4 | Falsche Cookie-Kontaktangabe entfernen | ✔ Test verhindert Rückkehr |
| P0-5 | Adressen trennen, Appenzeller Straße nicht als Kanzleianschrift | ✔ Test + Codehinweis |
| P0-6 | Kein Tracking vor Einwilligung, keine Fremdschriften | ✔ QA-geprüft |
| P0-7 | Impressum vervollständigen (Kammer, Aufsicht, Berufshaftpflicht, USt-IdNr.) | ⚠ **offen** — `launch:check` blockiert |
| P0-8 | Formularzustellung einrichten | ⚠ **offen** — `launch:check` blockiert |
| P0-9 | Deutsche Cookie-/Datenschutzangaben | ✔ neu erstellt, juristische Abnahme offen (`docs/09`) |
| P0-10 | 301/410 für Alt-URLs | ✔ umgesetzt und geprüft |

### P1 — in den ersten Wochen

| # | Maßnahme | Status |
| --- | --- | --- |
| P1-1 | Crawl der alten Seite nachholen, Redirect-Map vervollständigen | offen — Skript liegt bei |
| P1-2 | Search Console: Entfernung der Demo-URLs, Neuindexierung | offen — `docs/06` |
| P1-3 | Beratungssprachen bestätigen, BHS-Seite freigeben | offen — `docs/08` |
| P1-4 | Fotografie beauftragen | offen — `docs/12` |
| P1-5 | Teamangaben und Kooperationspartner klären | offen — `docs/08` |
| P1-6 | Google-Unternehmensprofil abgleichen (NAP) | offen — `docs/05` |
| P1-7 | Externer Test mit Screenreader | offen — `docs/10` |

### P2 — danach

| # | Maßnahme |
| --- | --- |
| P2-1 | Wissensbereich fortschreiben (ein Beitrag pro Monat) |
| P2-2 | Freigegebene Bewertungen mit Quelle und Datum ergänzen |
| P2-3 | Gründungsberatung entscheiden und ggf. veröffentlichen |
| P2-4 | Fristen-Terminliste redaktionell befüllen |
| P2-5 | Migration in ein CMS prüfen (`docs/18`) |

---

## 5. Was am Ende zählt

Die alte Website hat in der Sache nicht zu wenig behauptet, sondern zu viel —
und das Falsche. Sie sprach von Portfolioverwaltung, von sieben Experten und von
einer internationalen Beratung, die es nicht gibt. Gleichzeitig fehlte das, was
eine Steuerkanzlei tatsächlich glaubwürdig macht: eine nachvollziehbare
Beschreibung der Arbeitsweise, klare Zuständigkeitsgrenzen und ein sichtbar
sorgfältiger Umgang mit vertraulichen Daten.

Der Neuaufbau dreht dieses Verhältnis um. Er behauptet weniger und zeigt mehr.
