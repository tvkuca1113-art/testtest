# Phase 4 — Designsystem

Quelle der Wahrheit: [`src/styles/tokens.css`](../src/styles/tokens.css).
Kein Wert wird in einer Komponente hart geschrieben.

---

## 1. Farbe

### Markenpalette

| Token | Wert | Verwendung |
| --- | --- | --- |
| `--ink` | `#101918` | Haupttext, dunkelstes Band |
| `--deep-teal` | `#173A37` | Primärfläche, Buttons, Fußzeile |
| `--linen` | `#F4F0E8` | warme Sekundärfläche |
| `--paper` | `#FBFAF6` | Standardhintergrund |
| `--oxide` | `#B76548` | Akzent: Linien, Marken, Fokusring |
| `--sage-mist` | `#D7E2DC` | kühle, ruhige Fläche |
| `--muted-brass` | `#B4976B` | Akzent auf dunklem Grund |
| `--white` | `#FFFFFF` | Karten |

### Abgeleitete Werte — und warum sie nötig waren

Die Prüfung der Markenpalette hat zwei Lücken ergeben. Beide sind gelöst, nicht
ignoriert:

| Problem | Messung | Lösung |
| --- | --- | --- |
| `--oxide` auf `--paper` erreicht nur **4,05:1** | unter 4,5:1 → für Fließtext unzulässig | `--oxide-ink: #8E4A31` → **6,33:1**. Oxide bleibt für Linien, Marken und Fokusring (dort genügen 3:1). |
| `--muted-brass` auf `--deep-teal` erreicht **4,47:1** | knapp unter 4,5:1 | `--brass-light: #CBB48D` → **6,16:1** für Kleintext auf dunklem Grund |

Weiterer Grund gegen Oxide als Buttonfläche: Weiß auf `--oxide` ergibt 4,23:1 —
zu wenig für Buttontext. Deshalb ist die Primärfläche `--deep-teal` (Weiß darauf
**12,4:1**). Das passt zusätzlich besser zu „ruhiger Autorität“ als ein warmes
Rotbraun.

### Kontrastnachweise

Berechnet nach WCAG 2.x (relative Luminanz, sRGB-Linearisierung).

| Vordergrund | Hintergrund | Verhältnis | Anforderung | Ergebnis |
| --- | --- | --- | --- | --- |
| `--ink` | `--paper` | ≈ 16,3:1 | 4,5:1 | ✔ |
| `--deep-teal` | `--linen` | ≈ 11,0:1 | 4,5:1 | ✔ |
| `--oxide-ink` | `--paper` | ≈ 6,3:1 | 4,5:1 | ✔ Links, Eyebrow |
| `--ink-64` (`#5C6564`) | `--paper` | ≈ 5,0:1 | 4,5:1 | ✔ Sekundärtext |
| `--white` | `--deep-teal` | ≈ 12,4:1 | 4,5:1 | ✔ Buttontext |
| `--brass-light` | `--deep-teal` | ≈ 6,2:1 | 4,5:1 | ✔ Kleintext dunkel |
| `--muted-brass` | `--deep-teal` | ≈ 4,5:1 | 3:1 (groß) | ✔ nur große Schrift |
| `--oxide` | `--paper` | ≈ 4,1:1 | 3:1 (Bedienelement) | ✔ Fokusring, Linien |
| `--danger` (`#8C2F22`) | `--paper` | ≈ 7,4:1 | 4,5:1 | ✔ Fehlertext |
| `--success` (`#1F5D43`) | `--paper` | ≈ 6,6:1 | 4,5:1 | ✔ Erfolgstext |

`--ink-40` (`#98A09E`) ist ausdrücklich **nur dekorativ** — nie für Text.

### Flächenverteilung

Zielverhältnis: rund 55 % warme helle Flächen (`--paper`, `--linen`), 25 %
dunkel (`--deep-teal`, `--ink`), 15 % neutral, maximal 5 % Akzent.

Erreicht durch die Abschnittsfolge der Startseite:

```
Hero      paper + linen-Feld
Navigator paper
Haltung   linen
Schwerpunkte paper
Kanzlei   sage-mist
Ablauf    deep-teal      ← dunkles Band
Vertrauen paper
Wissen    linen
Fragen    paper
Abschluss ink            ← dunkles Band
Fußzeile  deep-teal
```

Zwei dunkle Bänder im Verlauf, nicht durchgehend grün. Oxide erscheint nur als
Haarlinie, Eyebrow-Text, Fokusring und Aufzählungsmarke.

---

## 2. Typografie

| | Schrift | Lizenz | Einsatz |
| --- | --- | --- | --- |
| Editorial | **Source Serif 4** (variabel) | OFL 1.1 | H1–H3, Zitate, Zahlen |
| Interface | **Manrope** (variabel) | OFL 1.1 | Fließtext, Navigation, Formulare |

Selbst gehostet aus `src/assets/fonts/`. Keine Verbindung zu Google.

**Zeichenabdeckung:** Je Familie sind zwei Schnitte geladen — `latin` und
`latin-ext`. Der erweiterte Satz enthält die für BHS nötigen Zeichen (č, ć, š,
ž, đ). Beide stehen im Font-Stack hintereinander; Browser ersetzen fehlende
Zeichen zeichenweise und laden `latin-ext` nur, wenn eine Seite es braucht. Die
deutschen Seiten laden die Datei nicht.

**Layout-Shift:** Die Hauptschnitte sind mit `adjustFontFallback` geladen. Next
berechnet daraus eine metrisch angepasste Ersatzschrift (`size-adjust`,
`ascent-override`), sodass beim Schriftwechsel nichts springt.

### Skala

Fluide Werte zwischen 360 px und 1600 px:

| Token | Bereich | Einsatz |
| --- | --- | --- |
| `--step-display-xl` | 42 → 80 px | H1 im Kopfbereich |
| `--step-display-l` | 34 → 54 px | H2, H1 der Unterseiten |
| `--step-display-m` | 26 → 36 px | H3, Zitate |
| `--step-title` | 20 → 24 px | Kartentitel |
| `--step-lead` | 19 → 23 px | Lead-Absatz |
| `--step-body` | 17 px | Grundtext |
| `--step-small` | 15 px | Sekundärtext |
| `--step-eyebrow` | 14 px | Versalzeile |

Eyebrows sind 14 px bei `0.06em` Laufweite und Halbfett — bewusst kein
gesperrter 11-px-Kleintext.

### Regeln

- Zeilenhöhe: 1,72 im Text, 1,14 im Display.
- Zeilenlänge: `--measure` = 44 rem (≈ 70 Zeichen); Headlines 20–26 Zeichen.
- Negative Laufweite nur im Display (`-0.018em`).
- Kein Kursiv über mehrere Zeilen (im Deutschen schlechter lesbar) — Zitate
  stehen aufrecht in Serif hinter einer Oxide-Linie.
- `text-wrap: balance` für Überschriften, `pretty` für Absätze.
- Zahlen tabellarisch (`font-variant-numeric: tabular-nums`).
- Bei 200 % Zoom kein horizontales Scrollen der Seite.

---

## 3. Raster und Abstand

| Breakpoint | Spalten |
| --- | --- |
| < 48 rem (768 px) | 4 |
| 48–64 rem | 6 |
| ≥ 64 rem (1024 px) | 12 |

Container 82,5 rem (1320 px), Editorial-Bleed 96 rem, Lesebreite 44 rem.
Zwischenraum `clamp(1.25rem, 4vw, 2.5rem)`.

Abstandsskala auf 4-px-Basis: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
Abschnittsabstand `clamp(4rem, 9vw, 8.5rem)`.

**Kontrollierte Asymmetrie statt Kartenreihen.** Wiederkehrende Aufteilungen:
7/5 (Kopfbereich), 4/8 (Leistungsabschnitte), 6/5 (Kanzlei). Die Schwerpunkte
der Startseite sind eine nummerierte Liste mit Subgrid, keine drei gleichen
Karten. Die Situationsauswahl ist eine zweispaltige Liste mit Haarlinien.

---

## 4. Radien, Tiefe, Bewegung

Radien bewusst klein: 2 px, 3 px, 5 px, plus Pille für Marker. Keine großen
Rundungen, keine schwebenden Glaskarten.

Tiefe entsteht über Fläche und Haarlinien. Schatten gibt es an genau zwei
Stellen: Mega-Menü und Einwilligungshinweis.

| Dauer | Wert | Einsatz |
| --- | --- | --- |
| `--dur-fast` | 170 ms | Farbe, Rahmen |
| `--dur-base` | 260 ms | Menü, Akkordeon |
| `--dur-reveal` | 640 ms | Einblendungen |

Easing: `--ease-calm: cubic-bezier(0.22, 0.61, 0.24, 1)`.

Bei `prefers-reduced-motion: reduce` werden alle Dauern auf 1 ms gesetzt und die
Signatur-Interaktion zeigt dauerhaft den Endzustand.

### Mikrointeraktionen

| Element | Verhalten |
| --- | --- |
| Buttons | Der **Pfeil** wandert 0,25 em, nicht der Button |
| Karten | Rahmen dunkelt, 2 px Hebung, Oxide-Marke wächst links auf 3 rem |
| Ablauflinie | wird beim Scrollen gezeichnet (`animation-timeline: view()`) |
| Akkordeon | senkrechter Strich des Plus verschwindet, waagerechter bleibt |
| Navigation | Oxide-Unterstrich für den aktiven Bereich, keine Farbfläche |

Kein Scroll-Hijacking, kein erzwungenes horizontales Scrollen, kein
Ersatzcursor, kein Ton, kein Ladebildschirm, keine 3D-Effekte.

---

## 5. Komponentenzustände

**Buttons** — `primary` (Teal/Weiß), `secondary` (Rahmen), `quiet` (Textlink),
`invert` und `invertOutline` für dunkle Flächen. Mindesthöhe 44 px.

**Formularfelder** — Beschriftung immer sichtbar (kein Placeholder als Label).
Fehler: roter Rahmen, roter Hintergrund, Text unter dem Feld, `aria-invalid`,
`aria-describedby`. Zusätzlich eine Fehlerübersicht mit `role="alert"`, die den
Fokus erhält und je Fehler auf das Feld verlinkt.

**Fokus** — durchgehend `3px solid var(--focus-ring)` mit 2 px Abstand. Nie
entfernt. Auf dunklen Flächen `--brass-light`.

**Bei `forced-colors: active`** übernehmen Systemfarben; die dekorative
Hero-Grafik wird zurückgenommen, weil sie keine eigene Information trägt.

---

## 6. Verbindliche Zugänglichkeitsregeln

1. Genau eine H1 pro Seite, lückenlose Überschriftenfolge (automatisch geprüft).
2. Sprunglink als erstes fokussierbares Element.
3. Bedienelemente mindestens 44 × 44 px.
4. Text 4,5:1, grafische Bedienelemente 3:1.
5. Keine Information allein über Farbe.
6. Ein `<nav>` im DOM — der mobile Dialog ist dasselbe Element, per CSS
   umgeformt. Keine doppelte, versteckte Navigation.
7. Mobiler Dialog: Fokusfalle, Escape schließt, Rückfokus auf den Auslöser.
8. Akkordeons als `<details>`/`<summary>` — ohne JavaScript nutzbar.
9. Sprachwechsel im Text mit `lang` auszeichnen.
10. Kein Text in Bildern, die Information tragen.
11. Nutzbar bei 200 % Zoom ohne horizontales Scrollen.
12. Jede Animation hat eine statische Entsprechung.

Testplan und Ergebnisse: `docs/10-barrierefreiheit-qa.md`.
