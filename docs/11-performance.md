# Performance

## 1. Gemessener Stand

Startseite, Produktionsbuild, über HTTP mit gzip gemessen:

| Ressource | gzip |
| --- | --- |
| HTML | 25,9 KB |
| CSS (3 Dateien) | 12,6 KB |
| JavaScript beim ersten Laden (9 Dateien) | 191,2 KB |
| Manrope latin (vorgeladen) | 24,8 KB |
| Source Serif 4 latin (vorgeladen) | 50,8 KB |
| Bilder | 0 |
| **Summe** | **≈ 305 KB** |

Nachzumessen:

```bash
npm run build && npm run start
curl -s http://localhost:3000/ | grep -oE '<script[^>]+src="[^"]+"' \
  | grep -oE '/_next/[^"]+' | sort -u \
  | xargs -I{} curl -s -H 'Accept-Encoding: gzip' -o /dev/null \
      -w '%{size_download}\n' http://localhost:3000{} \
  | awk '{t+=$1} END {printf "First-Load JS: %.1f KB gzip\n", t/1024}'
```

---

## 2. Budgets

| Größe | Budget | Stand |
| --- | --- | --- |
| First-Load JS (gzip) | ≤ 200 KB | 191,2 KB ✔ |
| CSS (gzip) | ≤ 20 KB | 12,6 KB ✔ |
| HTML (gzip) | ≤ 30 KB | 25,9 KB ✔ |
| Schriften beim ersten Aufruf | ≤ 80 KB | 75,6 KB ✔ |
| Fremdanfragen | 0 | 0 ✔ |
| Bild über der Falz | ≤ 150 KB | noch keins |

Bei Überschreitung nicht das Budget erhöhen, sondern die Ursache prüfen.

---

## 3. Was umgesetzt ist

**Auslieferung.** 47 von 47 Routen statisch vorgebaut. Kein Server im Pfad außer
für den Formularendpunkt.

**Kein Fremdinhalt.** Keine Schriften, Skripte, Karten oder Einbettungen von
Dritten. Damit entfallen DNS-Auflösung, Verbindungsaufbau und TLS-Handshake zu
weiteren Hosts vollständig — der übliche größte LCP-Bremsklotz.

**Schriften.** Selbst gehostet über `next/font/local`, automatisch vorgeladen und
mit `font-display: swap`. Für die Hauptschnitte berechnet Next eine metrisch
angepasste Ersatzschrift (`size-adjust`, `ascent-override`), sodass beim
Schriftwechsel nichts springt. Der erweiterte Zeichensatz (`latin-ext`, für BHS)
ist **nicht** vorgeladen und wird nur geholt, wenn eine Seite ihn braucht — die
deutschen Seiten laden ihn nie.

**Signatur-Interaktion ohne JavaScript.** Umgesetzt mit
`animation-timeline: view()`. In unterstützenden Browsern läuft die Animation
außerhalb des Hauptthreads; animiert werden nur `transform` und `opacity`, also
keine Layout- oder Paint-Arbeit. Ohne Unterstützung, bei reduzierter Bewegung und
unter 1024 px Breite steht dauerhaft der Endzustand.

**Ablauflinie** ebenfalls scroll-getrieben in CSS, kein Beobachter, kein Timer.

**Client-JavaScript nur dort, wo nötig:** Kopfzeile (Menü, Fokusfalle), mobile
Aktionsleiste, Einwilligung, Kontaktformular. Alles andere sind
Server-Komponenten.

**Eine Optimierung aus der Messung:** Die Kontaktseite lud eine
Validierungsbibliothek mit 299 KB unkomprimiert, nur für die Vorprüfung im
Browser. Ersetzt durch eine eigene, getestete Prüffunktion, die auf Server und
Client dieselbe ist. Die Abhängigkeit ist entfernt.

---

## 4. Kernwerte

| Wert | Ziel | Voraussetzungen geschaffen |
| --- | --- | --- |
| LCP | < 2,5 s | Statisches HTML, LCP-Element ist Text in vorgeladener Schrift, kein Bild über der Falz, keine Fremdanfrage |
| CLS | < 0,1 | Metrisch angepasste Ersatzschrift; keine nachladenden Inhalte; Animation nur auf `transform`/`opacity`; `contain: layout paint` auf der Hero-Grafik |
| INP | < 200 ms | Wenig Client-Code, kein Fremdskript, Interaktion ohne JavaScript |

**Nicht behauptet:** eine Lighthouse-Punktzahl. In der Bauumgebung war kein
steuerbarer Browser verfügbar. Die Zahlen in Abschnitt 1 sind echte
Transfermessungen. Der Lighthouse-Lauf gehört in die Startcheckliste.

---

## 5. Nach dem Start messen

```bash
npx lighthouse https://steuerberaterin-hodzic.de \
  --preset=desktop --output=html --output-path=./lighthouse-desktop.html
npx lighthouse https://steuerberaterin-hodzic.de \
  --form-factor=mobile --throttling.cpuSlowdownMultiplier=4 \
  --output=html --output-path=./lighthouse-mobile.html
```

Zusätzlich: PageSpeed Insights für Feldwerte, Search Console → Core Web Vitals
nach 28 Tagen.

---

## 6. Wenn Bilder dazukommen

Der größte künftige Risikofaktor. Deshalb verbindlich:

1. `next/image` verwenden — nie `<img>` von Hand.
2. Immer `width` und `height` setzen (verhindert CLS).
3. Genau **ein** Bild pro Seite mit `priority`, und nur wenn es über der Falz liegt.
4. Alle übrigen Bilder lazy (Standard von `next/image`).
5. AVIF und WebP sind konfiguriert; Ausgangsdateien in ausreichender Auflösung
   liefern, nicht hochskalieren.
6. `sizes` passend zum Layout setzen, damit keine überbreiten Varianten geladen
   werden.
7. Nach jeder Bildlieferung Abschnitt 1 neu messen.

Vorgaben zu Formaten und Größen: `docs/12-bildkonzept.md`.

---

## 7. Was bewusst nicht getan wurde

| Nicht getan | Grund |
| --- | --- |
| Kein Service Worker | Bei wenigen Änderungen pro Monat kein Nutzen, aber Risiko veralteter Auslieferung |
| Kein Prefetch aller Routen | Next macht das bereits bei Hover, mehr wäre Datenverschwendung |
| Kein kritisches CSS von Hand | Next liefert das CSS je Route ohnehin gesplittet |
| Keine Nonce-basierte CSP | Würde jede Seite dynamisch machen und LCP verschlechtern; ohne Fremdskripte ist der Gewinn gering (Begründung in `next.config.ts`) |
| Kein Bild-CDN | Es gibt keine Bilder; und ein weiterer Host bedeutet eine weitere Datenübertragung |
