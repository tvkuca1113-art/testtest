# Barrierefreiheit — Testplan und Status

Maßstab: WCAG 2.2, Stufe AA.

Legende: ✔ umgesetzt und geprüft · ▣ umgesetzt, menschliche Prüfung offen ·
⚠ offen

---

## 1. Automatisiert geprüft

Über `npm run audit:links` gegen die laufende Website, 41 Seiten:

| Kriterium | Status |
| --- | --- |
| Genau eine H1 je Seite (1.3.1, 2.4.6) | ✔ |
| Lückenlose Überschriftenfolge, kein Sprung H2→H4 | ✔ |
| Keine doppelten `id`-Attribute (4.1.1) | ✔ |
| Kein `<img>` ohne `alt` (1.1.1) | ✔ |
| `lang` am `<html>`-Element (3.1.1) | ✔ |
| Seitentitel eindeutig und aussagekräftig (2.4.2) | ✔ |

---

## 2. Umgesetzt, im Code überprüfbar

| Kriterium | Umsetzung | Status |
| --- | --- | --- |
| Sprunglink (2.4.1) | erstes fokussierbares Element, bei Fokus sichtbar | ✔ |
| Sichtbarer Fokus (2.4.7, 2.4.11) | `3px solid` mit 2 px Abstand, nie entfernt | ✔ |
| Fokus nicht verdeckt (2.4.11 neu in 2.2) | `scroll-padding-top` hält Ankerziele frei | ✔ |
| Kontrast Text (1.4.3) | ab 5,0:1, meist deutlich mehr; Rechenweg in `docs/03` | ✔ |
| Kontrast Bedienelemente (1.4.11) | Fokusring 4,05:1, Rahmen ≥ 3:1 | ✔ |
| Zielgröße (2.5.8 neu in 2.2) | mindestens 44 × 44 px | ✔ |
| Bedienbar mit Tastatur (2.1.1) | keine reinen Zeigergesten | ✔ |
| Keine Tastaturfalle (2.1.2) | Fokusfalle nur im offenen Dialog, Escape schließt | ✔ |
| Mobiler Dialog | Fokus wandert hinein, Escape schließt, Rückfokus auf die Schaltfläche | ✔ |
| Keine doppelte Navigation | **ein** `<nav>` im DOM, per CSS zum Dialog umgeformt | ✔ |
| Aufklappmenü (4.1.2) | `aria-expanded`, `aria-controls`, Klick und Hover, Escape | ✔ |
| Akkordeon | `<details>`/`<summary>` — ohne JavaScript nutzbar | ✔ |
| Beschriftungen (1.3.5, 3.3.2) | dauerhaft sichtbar, `autocomplete` gesetzt | ✔ |
| Fehlermeldungen (3.3.1, 3.3.3) | beschreibend, am Feld und in einer Übersicht | ✔ |
| Fehlerübersicht wird angekündigt (4.1.3) | `role="alert"`, erhält Fokus, verlinkt je Fehler | ✔ |
| Bewegung reduzierbar (2.3.3) | `prefers-reduced-motion`: Endzustand statt Animation | ✔ |
| Keine Information nur über Farbe (1.4.1) | Fehler zusätzlich als Text; aktiver Menüpunkt zusätzlich `aria-current` | ✔ |
| Sprachwechsel (3.1.2) | `lang="bs"` auf `/bhs`, `lang="de"` an deutschen Fachbegriffen darin | ✔ |
| Umbruch bei 400 % (1.4.10) | einspaltig, Tabellen scrollen im eigenen Container | ✔ |
| Textabstand (1.4.12) | keine festen Höhen an Textcontainern | ✔ |
| Erzwungene Farben | `forced-colors`-Block, Dekografik zurückgenommen | ✔ |
| Konsistente Navigation (3.2.3) | gleiche Reihenfolge auf allen Seiten | ✔ |
| Statusmeldungen (4.1.3) | Sendezustand und Einwilligungsstand als `role="status"` | ✔ |

---

## 3. Menschliche Prüfung — noch durchzuführen

Diese Prüfungen brauchen echte Geräte und echte Bedienung. Sie waren in der
Bauumgebung nicht möglich.

### 3.1 Nur Tastatur ▣

- [ ] `Tab` von oben: Sprunglink → Wortmarke → Menü → CTA → Inhalt
- [ ] Sprunglink springt tatsächlich zum Hauptinhalt
- [ ] Mega-Menü mit `Enter` öffnen, mit `Tab` durchlaufen, mit `Escape` schließen
- [ ] Nach `Escape` liegt der Fokus wieder auf der auslösenden Schaltfläche
- [ ] Mobiles Menü (Ansicht < 1024 px): Fokus verlässt den Dialog nicht
- [ ] Alle Akkordeons mit `Enter` und `Leertaste` bedienbar
- [ ] Formular vollständig ohne Maus ausfüllen und absenden
- [ ] Bei Fehlern: Fokus landet in der Übersicht, Links führen zum Feld
- [ ] Fokus ist an jeder Stelle sichtbar, auch auf dunklen Flächen

### 3.2 Screenreader ▣

VoiceOver (macOS/iOS) oder NVDA (Windows):

- [ ] Seitenstruktur über die Überschriftenliste sinnvoll navigierbar
- [ ] Bereiche (`banner`, `navigation`, `main`, `contentinfo`) angekündigt
- [ ] Aufklappmenü als Schaltfläche mit Zustand angekündigt
- [ ] Akkordeons als aufklappbar angekündigt
- [ ] Formularfelder mit Beschriftung und Hinweis angekündigt
- [ ] Fehlerübersicht wird beim Erscheinen vorgelesen
- [ ] Erfolgsmeldung wird vorgelesen
- [ ] `/bhs` wird mit bosnischer Aussprache gelesen, deutsche Fachbegriffe darin deutsch
- [ ] Dekorative Hero-Grafik wird **nicht** vorgelesen

### 3.3 Vergrößerung und Umbruch ▣

- [ ] 200 % Browserzoom: kein horizontales Scrollen der Seite
- [ ] 400 % bzw. 320 px Breite: einspaltig, nichts abgeschnitten
- [ ] Nur Textvergrößerung (200 %): keine Überlappung
- [ ] Tabelle in den Cookie-Einstellungen scrollt in ihrem Container

### 3.4 Weitere ▣

- [ ] Windows-Kontrastmodus: alle Bedienelemente erkennbar
- [ ] Systemeinstellung „Bewegung reduzieren“: Hero zeigt sofort den Endzustand,
      Ablauflinie ist vollständig gezeichnet
- [ ] Mobiler Screenreader (VoiceOver iOS / TalkBack)
- [ ] Bedienung mit Bildschirmtastatur auf einem Mobilgerät

---

## 4. Bekannte Einschränkungen

| Einschränkung | Grund | Wann behoben |
| --- | --- | --- |
| Alternativtexte für Fotografien fehlen | Es gibt noch keine Fotos | Mit der Bildlieferung (`docs/12`) |
| `/bhs` liegt unter `lang="de"` im `<html>`, der Inhalt ist mit `lang="bs"` ausgezeichnet | Eine Route mit eigener Sprache erfordert ein eigenes Root-Layout | Bei Einführung mehrsprachiger Routen (`docs/18`) |
| Keine externe Konformitätsbewertung | Aufwand und Zuständigkeit | Optional nach dem Start |

Zur zweiten Einschränkung: Erfüllt ist damit WCAG 3.1.2 („Sprache von Teilen“).
Streng genommen offen bleibt 3.1.1 („Sprache der Seite“) für `/bhs`. Der Weg zur
vollständigen Lösung ist in `docs/18-cms-migration.md` beschrieben; er wird mit
der Freigabe der BHS-Seite empfohlen.

---

## 5. Wenn eine Barriere gemeldet wird

1. Seite, Gerät, Browser und Hilfstechnologie erfassen.
2. Reproduzieren.
3. Betroffenes Erfolgskriterium bestimmen.
4. Beheben, `npm run audit:links` laufen lassen.
5. `/barrierefreiheit` fortschreiben, wenn eine Einschränkung wegfällt oder neu
   hinzukommt.

Der Rückmeldeweg steht auf `/barrierefreiheit`.
