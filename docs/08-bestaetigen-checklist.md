# [BESTÄTIGEN] — Was die Kanzlei freigeben muss

**Das ist das wichtigste Dokument für die Kanzlei.** Alles hier Aufgeführte ist
inhaltlich vorbereitet, wird aber **nicht ausgeliefert**, bis es bestätigt ist.
Es gibt keine Platzhalter und keine vorsichtigeren Formulierungen — die Aussage
fehlt vollständig.

Technisch: `confirmations` in [`src/content/site.ts`](../src/content/site.ts).
Ein Eintrag auf `true` schaltet die zugehörige Aussage frei.

### So sehen Sie, was zur Freigabe ansteht

```bash
NEXT_PUBLIC_SHOW_REVIEW_MARKERS=true npm run dev
```

Jede betroffene Stelle zeigt dann sichtbar `[BESTÄTIGEN]` mit dem Wortlaut, der
nach Freigabe erscheinen würde. **Nie in der Produktion setzen** —
`npm run launch:check` meldet das als Startblocker.

### Aktueller Stand

```bash
npm run launch:check
```

24 von 24 Freigaben offen. Fünf Startblocker (vier Impressumsangaben, eine
Formularzustellung).

---

## A. Startblocker — ohne diese Angaben darf die Seite nicht online gehen

| # | Frage | Schlüssel | Wo es hingehört |
| --- | --- | --- | --- |
| A1 | Name und Anschrift der **zuständigen Steuerberaterkammer** | `chamber` | `impressum.pending` |
| A2 | **Zuständige Aufsichtsbehörde** (in der Regel die Kammer) | `chamberSupervision` | `impressum.pending` |
| A3 | **Berufshaftpflichtversicherung**: Versicherer, Anschrift, räumlicher Geltungsbereich (§ 2 DL-InfoV) | `professionalIndemnity` | `impressum.pending` |
| A4 | **Umsatzsteuer-Identifikationsnummer**, sofern vorhanden (§ 27a UStG) | `vatId` | `impressum.pending` |
| A5 | **Wie sollen Formularanfragen zugestellt werden** — SMTP oder Webhook? Zugangsdaten? | — | `MAIL_TRANSPORT` in der Hosting-Umgebung |

Zu A5: Im Standardzustand (`MAIL_TRANSPORT=log`) landen Anfragen nur im
Server-Log und erreichen die Kanzlei **nicht**. Das ist Absicht — es soll
niemand versehentlich mit einer stillen Zustellung online gehen.

---

## B. Sprachen — betrifft mehrere Seiten gleichzeitig

| # | Frage | Schlüssel | Wirkung bei Freigabe |
| --- | --- | --- | --- |
| B1 | Wird auf **Bosnisch/Kroatisch/Serbisch** beraten? | `languagesBhs` | Sprachzeile im Kopfbereich, Abschnitt „Verständigung schafft Vertrauen“, FAQ-Antwort, Sprachauswahl im Formular, `availableLanguage` im JSON-LD |
| B2 | **Getrennt** nennen (bosnisch, kroatisch, serbisch) oder zusammengefasst als **BHS**? | — | Wortlaut überall dort, wo Sprachen genannt werden |
| B3 | Wird auf **Englisch** beraten? | `languageEnglish` | Sprachauswahl im Formular, JSON-LD |
| B4 | Darf `/bhs` **veröffentlicht** werden? | `bhsPagePublished` | Nimmt `noindex` weg, Aufnahme in die Sitemap, Verlinkung |
| B5 | Heißt das Format **„Porezna kafa“**? | `poreznaKafa` | Navigationseintrag und Übersichtsseite |

Zu B4 zusätzlich erforderlich: **muttersprachliche fachliche Durchsicht** der
BHS-Seite durch eine Person mit steuerlichem Verständnis. Es geht nicht um
Grammatik, sondern um Begriffe — eine falsch erklärte `Steuer-ID` oder ein
schiefer `Freibetrag` richtet mehr Schaden an als kein Text.

Die Seite ist durchgehend in bosnischer Ijekavica geschrieben (`gdje`,
`vrijeme`, `razumijete`, `prije`). Wird eine andere Hausvariante gewünscht, muss
sie **vollständig** umgestellt werden, nicht teilweise.

---

## C. Mandate und Leistungen

| # | Frage | Schlüssel | Wirkung |
| --- | --- | --- | --- |
| C1 | Werden aktuell **neue Mandate** angenommen? | `acceptingNewMandates` | FAQ-Antwort |
| C2 | Werden **private Einkommensteuermandate** übernommen — und in welchem Umfang? | `privateIncomeTaxMandates` | FAQ-Antwort; betrifft die Darstellung von `/privatpersonen/einkommensteuer` |
| C3 | Ist **Gründungsberatung** eine formale Leistung? | `companyFormationService` | Veröffentlicht `/unternehmen-gruenden`, Navigationseintrag, Karte in der Situationsauswahl, Anliegen im Formular, BHS-Karte |
| C4 | Wird **bundesweit** beraten? | `nationwideAdvice` | FAQ-Antwort, `areaServed` im JSON-LD (Stadt → Land) |
| C5 | Gibt es die **kostenlose Online-Beratung am Mittwoch** noch? | `wednesdayFreeConsultation` | Derzeit nirgends erwähnt; bei Freigabe eigener Hinweis |
| C6 | Ist das **Erstgespräch** kostenfrei oder abrechenbar? | `initialConsultationPricing` | FAQ-Antwort. Bis dahin lautet die Handlungsaufforderung „Erstgespräch anfragen“ — ohne Kostenaussage. |
| C7 | Welche **Reaktionszeit** kann zugesagt werden? | `responseTime` | FAQ-Antwort. Ohne Zusage steht nichts. |

**Wichtig zu C2 — bitte zuerst klären:** Nach öffentlicher Quellenlage gehört
`Appenzeller Str. 106` zur Beratungsstelle eines Lohnsteuerhilfevereins
(`jh-lohnsteuerhilfeverein.de`), nicht zur Kanzlei. Die Befugnis eines
Lohnsteuerhilfevereins ist gesetzlich eng begrenzt.

Zu klären ist deshalb: Wohin führt `einkommensteuer@steuerberaterin-hodzic.de`?
Werden private Einkommensteuerfälle über die **Kanzlei** oder über den **Verein**
bearbeitet? Beides ist zulässig — aber die Website darf beides nicht vermischen.
Solange das offen ist, nennt die Website die Adresse als Kontaktweg für private
Einkommensteuer, ohne eine Zuordnung zu behaupten.

---

## D. Team und Partner

| # | Frage | Schlüssel |
| --- | --- | --- |
| D1 | Wie viele Personen arbeiten in der Kanzlei, mit welcher Rolle und welchem Namen? | `teamMembers` |
| D2 | Wer sind die **Kooperationspartner** — und stimmen diese der Nennung zu? | `cooperationPartners` |

Bei D1 bitte **getrennt** angeben, weil die Website das unterscheidet:

- angestellte Mitarbeitende der Kanzlei
- Berufsträger mit eigener Bestellung
- Dienstleister für Buchhaltungsarbeiten
- unabhängige Kooperationspartner

Grund: Wenn die früheren „7+ Experten“ Kooperationspartner einschlossen, dürfen
diese nicht als Team der Kanzlei erscheinen. Solange D1 offen ist, zeigt
`/kanzlei/team` sachlich, dass die fachliche Verantwortung bei Jasmina Hodzic
liegt — und keine Profile.

---

## E. Zahlen und Bewertungen

| # | Frage | Schlüssel |
| --- | --- | --- |
| E1 | „**10+ Jahre** Erfahrung“ — ab wann gerechnet, worauf bezogen? | `yearsOfExperience` |
| E2 | „**200+ Mandanten**“ — Stand wann, laufende oder alle je betreuten? | `clientCount` |
| E3 | „**7+ Experten**“ — wer ist gezählt (siehe D1)? | `expertCount` |
| E4 | **Bewertungen**: Plattform, aktuelle Punktzahl, Anzahl, Freigabe der Zitate | `reviews` |

Diese drei Zähler standen auf der alten Startseite und waren indexiert. Sie
erscheinen nur wieder, wenn ihre Bedeutung dokumentiert ist.

Für E4 gilt zusätzlich: Bewertungen nur mit Plattform, Originaldatum und
nachvollziehbarer Quelle. Kein `aggregateRating` im JSON-LD ohne live prüfbare
Bewertungen — eine unbelegte Auszeichnung ist ein Verstoß gegen die
Richtlinien für strukturierte Daten und zugleich irreführende Werbung.

---

## F. Technik und Datenschutz

| # | Frage | Schlüssel |
| --- | --- | --- |
| F1 | Welche **Portale und Anwendungen** werden mit Mandanten genutzt? Dürfen sie genannt werden? | `technologyNames` |
| F2 | **DATEV**: Status und genutzte Produkte? | `datev` |
| F3 | **Hosting**: Anbieter, Serverstandort, Vertrag nach Art. 28 DSGVO, Speicherdauer der Logs? | `hosting` |

Solange F1/F2 offen sind, beschreibt `/digitale-zusammenarbeit` nur den **Ablauf**
und nennt keine Produktnamen. Das ist inhaltlich sogar vorteilhaft: Der Nutzen
liegt in der Klarheit der Abläufe, nicht im Namen der Software.

F3 ist für die Datenschutzerklärung erforderlich (dort als offener Punkt
markiert).

Zur externen DATEV-Inhaltsübernahme: Ein ungefilterter Nachrichtenstrom wird
nicht als Wissensangebot ausgegeben. Wird eine Quelle angebunden, erhält jedes
Thema eine eigene Einordnung der Kanzlei unter „Was bedeutet das für Sie?“ —
diese Überschrift ist bereits Teil der Beitragsvorlage.

---

## G. Fotografie

| # | Frage | Schlüssel |
| --- | --- | --- |
| G1 | Liegen professionelle Aufnahmen vor, und sind die **Nutzungsrechte** für die Website geklärt? | `photography` |

Aufnahmeliste und technische Anforderungen: `docs/12-bildkonzept.md`.

Solange keine freigegebenen Aufnahmen vorliegen, enthält die Website **keine
Bilder** — keine Stockfotos, keine Platzhalter, keine KI-erzeugten Portraits.
Das ist bewusst: Ein austauschbares Stockfoto einer fremden Person schadet dem
Vertrauen mehr als eine Seite ohne Bild.

---

## H. Für ein persönlicheres Profil

Diese Fragen sind keine Freigaben, sondern Rohmaterial. Die Antworten machen aus
einem korrekten Profil ein überzeugendes. Bitte in eigenen Worten, ruhig
mehrere Sätze:

1. Warum ist es Steuerberatung geworden — und nicht etwas anderes?
2. Was macht für Sie eine gute Beratung aus?
3. Was verstehen Mandanten am häufigsten falsch?
4. Welche Art von Fall ist für Sie besonders sinnvoll?
5. Was sollen Mandanten nach einem Gespräch empfinden?

Die Antworten werden für `/kanzlei/jasmina-hodzic` redaktionell verarbeitet.
Es wird **keine erfundene Lebensgeschichte** ergänzt.

---

## Ablauf der Freigabe

1. Dieses Dokument durchgehen und beantworten.
2. Antworten in `src/content/site.ts` (`confirmations` → `true`) und die
   konkreten Werte in `src/content/legal.ts` (`impressum.pending`) eintragen.
3. `npm run launch:check` — bis keine Startblocker mehr gemeldet werden.
4. `NEXT_PUBLIC_SHOW_REVIEW_MARKERS=true npm run dev` — prüfen, dass keine
   Marker mehr auftauchen, die auftauchen sollten.
5. Rechtstexte juristisch abnehmen lassen (`docs/09-rechtliche-pruefung.md`).
6. Startcheckliste abarbeiten (`docs/15-launch-checkliste.md`).
