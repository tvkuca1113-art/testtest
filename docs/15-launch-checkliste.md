# Startcheckliste

Reihenfolge einhalten. Punkte 1–5 sind Voraussetzung, ohne sie darf die Website
nicht online gehen.

---

## Vor dem Start

### 1. Inhaltliche Freigaben ⚠ Blocker

- [ ] `docs/08-bestaetigen-checklist.md` durchgegangen und beantwortet
- [ ] Freigaben in `src/content/site.ts` eingetragen
- [ ] Impressumsangaben in `src/content/legal.ts` ergänzt: Kammer,
      Aufsichtsbehörde, Berufshaftpflicht, USt-IdNr.
- [ ] `npm run launch:check` → **keine Startblocker**

### 2. Audit der alten Website nachholen ⚠ Blocker

Der Crawl war in der Bauumgebung nicht möglich (Netzrichtlinie, siehe
`docs/01-audit.md`, Abschnitt 0).

```bash
TARGET=https://steuerberaterin-hodzic.de npm run audit:crawl
```

- [ ] `audit-output/audit.md` gelesen
- [ ] `audit-output/inventory.csv` gegen `docs/07-redirect-map.md` abgeglichen
- [ ] Fehlende URLs in `src/lib/legacy-urls.ts` ergänzt
- [ ] `npm test` grün (prüft Ketten, Selbstverweise, Überschneidungen)
- [ ] `node scripts/generate-redirect-map.mjs` ausgeführt

### 3. Rechtliche Abnahme ⚠ Blocker

- [ ] `docs/09-rechtliche-pruefung.md` von einer qualifizierten Stelle abgezeichnet
- [ ] Trennung von Kanzlei und Lohnsteuerhilfeverein geklärt (Abschnitt 5 dort)
- [ ] Zuordnung von `einkommensteuer@steuerberaterin-hodzic.de` entschieden

### 4. BHS-Seite ⚠ Blocker, falls veröffentlicht werden soll

- [ ] Beratungssprachen bestätigt
- [ ] Muttersprachliche fachliche Durchsicht erfolgt
- [ ] `bhsPagePublished` und `languagesBhs` auf `true`

Andernfalls bleibt `/bhs` auf `noindex` — das ist ein gültiger Startzustand.

### 5. Formularzustellung ⚠ Blocker

- [ ] `MAIL_TRANSPORT` auf `smtp` oder `webhook` gesetzt
- [ ] `MAIL_TO` und `MAIL_FROM` gesetzt; Absender gehört zur eigenen Domain
- [ ] Bei SMTP: `npm i nodemailer` und Zugangsdaten hinterlegt
- [ ] **Testanfrage abgeschickt und im Postfach angekommen**
- [ ] Testanfrage aus dem Postfach gelöscht

### 6. Umgebung

- [ ] `NEXT_PUBLIC_SITE_URL` auf die Produktions-URL, mit `https://`
- [ ] `NEXT_PUBLIC_SHOW_REVIEW_MARKERS` **nicht** gesetzt oder `false`
- [ ] TLS-Zertifikat gültig, `http` → `https`
- [ ] Eine kanonische Hostform (mit oder ohne `www`), die andere leitet weiter
- [ ] `npm run check` und `npm run build` grün

### 7. Sichtprüfung in echten Browsern

Chrome, Safari, Firefox, jeweils mobil und Desktop:

- [ ] Startseite: Kopfbereich, Signatur-Animation, Situationsauswahl
- [ ] Menü öffnen und schließen, auch mobil
- [ ] Je eine Seite aus jedem Bereich
- [ ] Kontaktformular ausfüllen und absenden
- [ ] Fußzeile: Impressum, Datenschutz, Cookie-Einstellungen erreichbar
- [ ] 320 px Breite: keine horizontale Scrollleiste
- [ ] 200 % Zoom: alles lesbar und bedienbar
- [ ] Systemeinstellung „Bewegung reduzieren“: Hero zeigt den Endzustand
- [ ] Tastaturdurchlauf nach `docs/10`, Abschnitt 3.1

### 8. Messung

- [ ] `BASE=https://… npm run audit:links` → keine Befunde
- [ ] Lighthouse mobil und Desktop ausgeführt, Ergebnisse abgelegt
- [ ] Werte gegen die Budgets in `docs/11` geprüft

---

## Am Starttag

### 9. Umschaltung

- [ ] Sicherung der alten Website (Dateien und Datenbank) angelegt
- [ ] DNS oder Hosting umgestellt
- [ ] `https://…/` erreichbar, Statuscode 200
- [ ] `https://…/sitemap.xml` erreichbar, 38+ URLs
- [ ] `https://…/robots.txt` erreichbar

### 10. Alt-URLs live prüfen

```bash
for p in /ueber-uns/ /our-people/ /careers/ /portfolio-management/ \
         /category/financial-servies/ /jahresabschluss/; do
  printf "%-34s %s %s\n" "$p" \
    "$(curl -s -o /dev/null -w '%{http_code}' "https://steuerberaterin-hodzic.de$p")" \
    "$(curl -s -o /dev/null -w '%{redirect_url}' "https://steuerberaterin-hodzic.de$p")"
done
```

- [ ] `/ueber-uns/` → **301** auf `/kanzlei`, ein Sprung
- [ ] `/our-people/` → 301 auf `/kanzlei/team`
- [ ] `/careers/` → **410**
- [ ] `/portfolio-management/` → 410
- [ ] `/category/financial-servies/` → 410

**Wenn hier 200 statt 410 kommt:** Der Proxy greift in der Produktion nicht.
Bei statischem Export läuft kein Proxy — dann müssen 301 und 410 auf
Serverebene eingerichtet werden (`docs/17-deployment.md`).

### 11. Datenschutz live prüfen

- [ ] Entwicklerwerkzeuge, Netzwerkanalyse: **keine** Anfrage an einen fremden Host
- [ ] Keine Cookies vor einer Entscheidung
- [ ] Bei eingerichteter Messung: Skript erscheint erst nach Einwilligung
- [ ] Sicherheitskopfzeilen vorhanden:
      `curl -sI https://… | grep -iE 'content-security|strict-transport|x-frame'`

### 12. Suchmaschinen

- [ ] Search Console: Property, Sitemap eingereicht (`docs/06`)
- [ ] Bing Webmaster Tools eingerichtet
- [ ] Entfernungsanträge für Demo-URLs gestellt
- [ ] Sieben Kernseiten zur Indexierung angemeldet
- [ ] Google-Unternehmensprofil abgeglichen — **insbesondere: keine Appenzeller
      Straße als Kanzleianschrift**

---

## Nach dem Start

### 13. Erste 48 Stunden

- [ ] Server-Logs auf unerwartete 404 durchsehen
- [ ] Formulareingang beobachten — kommt jede Anfrage an?
- [ ] Auf Spam prüfen; falls nötig `RATE_LIMIT_MAX` senken
- [ ] Fußzeilen-Jahr korrekt (wird beim Build gesetzt)

### 14. Erste Woche

- [ ] Search Console: URL-Prüfung für zehn Demo-URLs — kommt der 410 an?
- [ ] Search Console: unerwartete 404 klären
- [ ] Rückmeldungen zu Bedienbarkeit einsammeln

### 15. Erster Monat

- [ ] `docs/16-30-tage-plan.md` abarbeiten

---

## Rückfallplan

Falls nach der Umschaltung ein schwerwiegender Fehler auftritt:

1. DNS oder Hosting auf die gesicherte alte Website zurückstellen.
2. Fehler in einer Vorschauumgebung nachstellen.
3. Beheben, `npm run check` und `npm run audit:links` laufen lassen.
4. Erneut umschalten.

Die Sicherung aus Punkt 9 ist die Voraussetzung dafür. Sie ist nicht optional.
