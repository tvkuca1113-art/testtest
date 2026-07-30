# Rechtliche Prüfung — Vorlage für die Abnahme

**Die Rechtstexte dieser Website sind fachlich strukturiert und vollständig
aufgebaut, aber nicht juristisch abgenommen.** Sie müssen vor der
Veröffentlichung von einer qualifizierten Stelle geprüft werden. Diese Liste
strukturiert die Prüfung, sie ersetzt sie nicht.

Zu prüfen: `src/content/legal.ts` sowie die Seiten `/impressum`,
`/datenschutz`, `/cookie-einstellungen`, `/barrierefreiheit`.

---

## 1. Impressum (§ 5 DDG, § 2 DL-InfoV)

| # | Punkt | Status |
| --- | --- | --- |
| 1.1 | Anbieter mit Name und Anschrift | ✔ vorhanden |
| 1.2 | Vertretungsberechtigte Person | ✔ Inhaberin genannt |
| 1.3 | Telefon und E-Mail | ✔ vorhanden |
| 1.4 | Berufsbezeichnung und Staat der Verleihung | ✔ „Steuerberaterin“, Deutschland |
| 1.5 | **Zuständige Kammer** | ⚠ **fehlt** |
| 1.6 | **Zuständige Aufsichtsbehörde** | ⚠ **fehlt** |
| 1.7 | Berufsrechtliche Regelungen mit Fundstelle | ✔ StBerG, DVStB, BOStB, StBVV |
| 1.8 | **Berufshaftpflichtversicherung** (Versicherer, Anschrift, räumlicher Geltungsbereich) | ⚠ **fehlt** |
| 1.9 | **USt-IdNr.** (§ 27a UStG), sofern vorhanden | ⚠ **fehlt** |
| 1.10 | Angabe zur Verbraucherstreitbeilegung | ✔ vorhanden — **Wortlaut prüfen** |
| 1.11 | Von jeder Seite in zwei Klicks erreichbar | ✔ Fußzeile |

Zu 1.10: Aktuell steht dort, dass keine Bereitschaft zur Teilnahme besteht. Bitte
prüfen, ob das zutrifft. **Hinweis:** Die EU-Plattform zur
Online-Streitbeilegung ist eingestellt worden; ein Link darauf wäre falsch und
ist deshalb nicht enthalten. Bitte gegen den aktuellen Rechtsstand prüfen.

Offene Angaben werden auf der Seite sichtbar als unvollständige Pflichtangaben
ausgewiesen und von `npm run launch:check` als Startblocker gemeldet.

---

## 2. Datenschutzerklärung (DSGVO, TDDDG)

| # | Punkt | Status |
| --- | --- | --- |
| 2.1 | Verantwortliche Stelle | ✔ |
| 2.2 | Server-Logdateien: Daten, Zweck, Rechtsgrundlage | ✔ Art. 6 Abs. 1 lit. f |
| 2.3 | **Speicherdauer der Logs** | ⚠ vom Hoster einsetzen |
| 2.4 | Kontaktformular: Pflichtfelder, Zweck, Rechtsgrundlage | ✔ lit. b / lit. f |
| 2.5 | Spamschutz (unsichtbares Feld, Ausfüllzeit, gekürzter IP-Hash) | ✔ beschrieben |
| 2.6 | Löschfristen für Anfragen ohne Mandat | ✔ beschrieben |
| 2.7 | Schriften: keine Fremdverbindung | ✔ zutreffend, technisch geprüft |
| 2.8 | Cookies und § 25 TDDDG | ✔ nur lokale Speicherung der Entscheidung |
| 2.9 | Reichweitenmessung nur mit Einwilligung | ✔ zutreffend |
| 2.10 | Karte ohne Einbettung | ✔ |
| 2.11 | Social Media ohne Einbettung | ✔ |
| 2.12 | **Auftragsverarbeiter benennen** (Hosting, E-Mail-Zustellung) | ⚠ ergänzen |
| 2.13 | Betroffenenrechte, Widerruf, Beschwerderecht | ✔ inkl. BayLDA |
| 2.14 | Berufsrechtliche Verschwiegenheit | ✔ eigener Abschnitt |
| 2.15 | Datum bzw. Stand | ⚠ Stand ergänzen |

---

## 3. Cookies und Einwilligung

| # | Punkt | Status |
| --- | --- | --- |
| 3.1 | Nichts wird vor der Entscheidung gesetzt oder geladen | ✔ technisch geprüft |
| 3.2 | Notwendige Kategorie ist erkennbar unabänderlich | ✔ als „Immer aktiv“ ausgewiesen, kein deaktiviertes Kästchen |
| 3.3 | Ablehnen ist so leicht wie Zustimmen | ✔ gleichrangige Schaltflächen |
| 3.4 | Widerruf jederzeit möglich | ✔ `/cookie-einstellungen`, in der Fußzeile verlinkt |
| 3.5 | Angaben zu Name, Zweck, Ablage und Dauer | ✔ Tabelle |
| 3.6 | Cookie-Angaben auf Deutsch | ✔ (alte Fassung war englisch) |
| 3.7 | Fehlerhafte Kontaktangabe entfernt | ✔ Rückkehr per Test verhindert |
| 3.8 | Kein Banner, wenn es nichts einzuwilligen gibt | ✔ — bitte bestätigen, dass das gewollt ist |

---

## 4. Berufsrechtliche Werbung

| # | Prüfpunkt | Status |
| --- | --- | --- |
| 4.1 | Keine Superlative, keine Alleinstellungsbehauptung | ✔ per Test |
| 4.2 | Kein Erfolgsversprechen | ✔ ausdrücklich verneint, wo das Thema berührt wird |
| 4.3 | Keine garantierte Steuerersparnis oder Rechtssicherheit | ✔ |
| 4.4 | Keine unbelegten Zahlen | ✔ Freigabe-Register |
| 4.5 | Keine erfundenen Bewertungen | ✔ |
| 4.6 | „Internationales Steuerrecht“ nicht als amtlicher Fachberatertitel | ✔ ausdrücklicher Hinweis auf zwei Seiten |
| 4.7 | Keine erlaubnispflichtigen Fremdleistungen angeboten | ✔ Anlage- und Vermögensverwaltung entfernt (410) |
| 4.8 | Abgrenzung zu Rechtsanwaltschaft, Notariat, Wirtschaftsprüfung | ✔ eigene Abschnitte |
| 4.9 | Vergütung sachlich dargestellt (StBVV), keine Festpreiswerbung | ✔ |
| 4.10 | Vertraulichkeit sichtbar berücksichtigt | ✔ Formular ohne Dateifeld, Hinweise an jedem Formular |
| 4.11 | Sachliche Unterrichtung über die Tätigkeit | zu prüfen |

---

## 5. Trennung von Kanzlei und Lohnsteuerhilfeverein

**Dieser Punkt ist der wichtigste der ganzen Liste.**

Nach öffentlicher Quellenlage gehört `Appenzeller Str. 106, 81475 München` zur
Beratungsstelle eines Lohnsteuerhilfevereins (`jh-lohnsteuerhilfeverein.de`) mit
Jasmina Hodzic als Beratungsstellenleiterin — nicht zur Steuerkanzlei.

| # | Prüfpunkt | Status |
| --- | --- | --- |
| 5.1 | Appenzeller Straße erscheint nicht als Kanzleianschrift | ✔ per Test ausgeschlossen |
| 5.2 | Beide Auftritte haben getrennte, eigene Impressen | zu prüfen |
| 5.3 | Kein Auftritt erweckt den Eindruck eines gemeinsamen Angebots | zu prüfen |
| 5.4 | Zuordnung von `einkommensteuer@steuerberaterin-hodzic.de` geklärt | ⚠ **offen** (`docs/08`, C2) |
| 5.5 | Darstellung privater Einkommensteuermandate entspricht der Zuordnung | ⚠ hängt an 5.4 |
| 5.6 | Vereinbarkeit von Kanzleitätigkeit und Leitung einer Beratungsstelle geprüft | zu prüfen |

Zu 5.6: Die Frage, ob und unter welchen Bedingungen eine Steuerberaterin eine
Beratungsstelle eines Lohnsteuerhilfevereins leiten darf, ist berufsrechtlich zu
klären. Das ist ausdrücklich keine Aussage über die Zulässigkeit, sondern ein
Prüfauftrag.

---

## 6. Weitere Punkte

| # | Prüfpunkt | Status |
| --- | --- | --- |
| 6.1 | Urheberrecht und Nutzungsrechte an Texten | ✔ eigens erstellt |
| 6.2 | Schriftlizenzen (OFL 1.1) hinterlegt | ✔ `/fonts/LICENSE-*.txt` |
| 6.3 | Bildrechte | offen — noch keine Bilder |
| 6.4 | Barrierefreiheitserklärung erforderlich? | zu prüfen (BFSG-Betroffenheit) |
| 6.5 | Verbindlichkeit der deutschen Fassung gegenüber `/bhs` | ✔ auf `/bhs` erklärt |
| 6.6 | Rechtstexte nicht maschinell übersetzt | ✔ nur Deutsch |

---

## Bestätigung

> Die Rechtstexte der Website wurden geprüft. Die offenen Punkte sind ergänzt.
> Die Website kann aus rechtlicher Sicht veröffentlicht werden.

Prüfende Stelle: ____________________  Datum: __________

Vorbehalte: ______________________________________________
