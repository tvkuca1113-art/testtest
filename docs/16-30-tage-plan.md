# Messplan für die ersten 30 Tage

Ziel: Nach 30 Tagen soll belegbar sein, dass die alten Demo-Inhalte aus dem Index
verschwunden sind, die neuen Seiten gefunden werden und Anfragen ankommen.

Aufwand: rund 20 Minuten pro Woche.

---

## Woche 1 — Funktioniert alles?

| Tag | Aufgabe | Erwartung |
| --- | --- | --- |
| 1 | Server-Logs auf 404 durchsehen | nur unbekannte Fremdaufrufe |
| 1 | Formular: Testanfrage abschicken und im Postfach prüfen | kommt an |
| 2 | Search Console: Sitemap-Status | „Erfolgreich“, 38+ URLs |
| 3 | URL-Prüfung für 10 Demo-URLs | 410 gemeldet |
| 5 | Search Console → Seiten | erste indexierte neue Seiten |
| 7 | Anfragen zählen und nach Art notieren | Ausgangswert |

Wichtigster Punkt der Woche: Kommt jede Formularanfrage tatsächlich an? Alles
andere ist reparierbar, eine verlorene Mandatsanfrage nicht.

---

## Woche 2 — Kommt der Index in Bewegung?

| Aufgabe | Erwartung |
| --- | --- |
| Search Console → Seiten → „Gelöscht (410)“ | Demo-URLs erscheinen hier |
| Search Console → „Weitergeleitet“ | `/ueber-uns/`, `/our-people/` u. a. |
| Search Console → Suchanfragen | erste Anfragen zu „Steuerberaterin München“ |
| Weiterleitungen auf Ketten prüfen | jede genau ein Sprung |
| Bing: Site Scan | keine Befunde |

**Warnzeichen:** Demo-URLs stehen weiter unter „Indexiert“. Dann prüfen, ob die
URL wirklich 410 liefert (`docs/15`, Punkt 10).

---

## Woche 3 — Wird das Richtige gefunden?

| Aufgabe | Worauf achten |
| --- | --- |
| Suchanfragen nach Seite auswerten | Passt die Suchanfrage zur Seite, die erscheint? |
| Positionen der Zielbegriffe notieren | Ausgangswert für den Vergleich |
| Seiten mit Impressionen, aber ohne Klicks | Titel oder Description nachschärfen |
| Seiten ohne Impressionen | fehlt interne Verlinkung? |
| Anfragen nach Art auswerten | Welche Zielgruppe meldet sich? |

Erste inhaltliche Entscheidung: Wenn eine Zielgruppe deutlich überwiegt, bekommt
sie den nächsten Wissensbeitrag.

---

## Woche 4 — Bilanz und nächste Schritte

### Technischer Durchgang

- [ ] `BASE=https://… npm run audit:links` → keine Befunde
- [ ] Lighthouse mobil und Desktop, Vergleich mit den Startwerten
- [ ] Search Console → Core Web Vitals (Feldwerte erscheinen ab Tag 28)
- [ ] Search Console → Sicherheitsprobleme und manuelle Maßnahmen: leer
- [ ] Server-Logs: verbleibende 404 in die Redirect-Map aufnehmen oder belassen

### Zahlen festhalten

| Kennzahl | Tag 30 | Woher |
| --- | --- | --- |
| Indexierte Seiten | | Search Console → Seiten |
| Als 410 erkannte Demo-URLs | | Search Console → Seiten |
| Noch indexierte Demo-URLs | **Ziel: 0** | Search Console |
| Impressionen | | Search Console → Leistung |
| Klicks | | Search Console → Leistung |
| Position „Steuerberaterin München“ | | Search Console |
| Anfragen über das Formular | | Postfach |
| Anrufe | | Notizen |
| LCP mobil | | Lighthouse / Feldwerte |
| CLS | | dito |

### Bewertung

Drei Fragen, ehrlich beantwortet:

1. **Sind die Demo-Inhalte weg?** Das war das Hauptproblem der alten Website.
   Wenn hier noch etwas steht, hat es Vorrang vor allem anderen.
2. **Kommen Anfragen an — und die richtigen?** Nicht die Zahl allein zählt,
   sondern ob die Anliegen zu den Schwerpunkten passen.
3. **Welche Seite hat gefehlt?** Jede Frage, die per Telefon oder E-Mail kommt und
   auf der Website hätte stehen können, ist ein Auftrag für die nächste
   Ergänzung.

---

## Danach: monatliche Routine (15 Minuten)

1. Search Console: Suchanfragen, Seiten, Core Web Vitals.
2. Anfragen: Anzahl und Art gegen den Vormonat.
3. Ein Wissensbeitrag oder eine inhaltliche Verbesserung.
4. Offene Freigaben aus `docs/08` nachziehen — jede erteilte Freigabe macht die
   Website belegbar stärker.

### Jährlich

- [ ] Rebuild, damit das Jahr in der Fußzeile stimmt
- [ ] Impressum und Datenschutzerklärung gegen die aktuelle Rechtslage prüfen
- [ ] Abhängigkeiten aktualisieren (`npm outdated`), danach `npm run check`
- [ ] Sprechzeiten und Kontaktdaten gegenprüfen
- [ ] Wissensbeiträge auf Aktualität prüfen, `reviewed` fortschreiben
- [ ] Google-Unternehmensprofil abgleichen

---

## Was **nicht** in die Bewertung gehört

- Absprungrate. Wer auf `/kontakt` landet, das Telefon nimmt und anruft, hat
  genau das getan, was die Seite erreichen soll.
- Verweildauer. Eine Leistungsseite, die schnell beantwortet, was jemand wissen
  wollte, ist gut — nicht schlecht.
- Sitzungsaufzeichnungen und Heatmaps. Für eine Kanzlei mit vertraulichen
  Sachverhalten unangemessen.
