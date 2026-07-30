# Bildkonzept, Aufnahmeliste und technische Vorgaben

**Stand: Die Website enthält keine Bilder.** Das ist eine Entscheidung, keine
Lücke. Solange keine freigegebenen Aufnahmen vorliegen, gibt es keine
Stockfotos, keine Platzhalter und keine KI-erzeugten Portraits. Ein
austauschbares Stockfoto einer fremden Person schadet dem Vertrauen einer
Steuerkanzlei mehr als eine Seite ohne Bild.

Freigabe über `photography` in `src/content/site.ts`.

---

## 1. Bildsprache

**Ziel:** editoriale Präzision mit menschlicher Wärme. Näher an einer
angesehenen Kanzlei und einer anspruchsvollen Publikation als an einer
Unternehmensbroschüre.

| Ja | Nein |
| --- | --- |
| natürliches Licht, weiche Schatten | Blitz von vorn, harte Schlaglichter |
| ruhige, warme Neutraltöne (passend zu `--linen`, `--paper`) | kühles Blau, hohe Sättigung |
| echte Räume der Kanzlei | Stockbüros, Glasfassaden |
| Hände, Papier, Gespräch | Sparschweine, Münzen, Taschenrechner |
| Blick zur Kamera oder in die Arbeit | gestellte Daumen hoch, verschränkte Arme |
| Raum für Text im Bild | randvolle Komposition |
| leichte Körnung erlaubt | Weichzeichner, starke Filter, HDR |

**Unbedingt vermeiden:** Handschlag-Motive, anonyme Teams im Kreis, Wolkenkratzer,
erfundene Software-Oberflächen, Diagramme als Dekoration, blaue Farbverläufe.

---

## 2. Aufnahmeliste

Priorität 1 bringt die Website sichtbar voran; Priorität 2 und 3 folgen.

| # | Motiv | Format | Prio | Einsatz |
| --- | --- | --- | --- | --- |
| 1 | **Editorial-Portrait Jasmina Hodzic** — halbe Figur, ruhiger Blick, Raum links oder rechts für Text | 4:5 und 3:2 | 1 | Kopfbereich `/kanzlei/jasmina-hodzic`, Startseite |
| 2 | **Beratung am Tisch** — zwei Personen, Unterlagen, aus leichter Distanz | 3:2 | 1 | `/digitale-zusammenarbeit`, Startseite |
| 3 | **Ein Dokument erklären** — Hände, Stift, Papier; Gesicht angeschnitten | 3:2 | 1 | Leistungsseiten |
| 4 | **Kanzleidetails** — Schreibtisch, Aktenordner, Licht am Fenster, Pflanze | 1:1 und 3:2 | 1 | Zwischenflächen |
| 5 | **Zweites Portrait, wärmer** — im Gespräch, nicht zur Kamera | 4:5 | 2 | Zitatabschnitt |
| 6 | **Teamaufnahme** — nur wenn Team bestätigt (`teamMembers`) | 3:2 | 2 | `/kanzlei/team` |
| 7 | **Einzelportraits Team** — gleiche Optik wie 1 | 1:1 | 2 | `/kanzlei/team` |
| 8 | **Digitaler Termin** — Bildschirm mit Videogespräch, **ohne echte Mandantendaten** | 3:2 | 2 | `/digitale-zusammenarbeit` |
| 9 | **München-Bezug** — zurückhaltend, kein Postkartenmotiv; Straße in Solln, Weg zur Kanzlei | 3:2 | 3 | `/kontakt` |
| 10 | **Beiläufige Momente** — Notieren, Telefonieren, Nachdenken | frei | 3 | Wissensbereich |
| 11 | **Hochformat-Portraits** für Social Media | 4:5 und 9:16 | 3 | Facebook, Instagram |

### Am Set unbedingt beachten

**Keine echten Mandantendaten im Bild.** Keine Namen, keine Steuernummern, keine
Bescheide, keine Bildschirminhalte mit echten Daten, keine lesbaren
Aktenrücken. Für Aufnahmen mit Unterlagen ausschließlich vorbereitete
Blindtext-Dokumente verwenden. Dieser Punkt ist nicht verhandelbar: Ein einziges
lesbares Detail wäre eine Verletzung der Verschwiegenheitspflicht.

Bildschirme entweder ausschalten oder mit einem vorbereiteten, erkennbar
neutralen Inhalt zeigen.

---

## 3. Technische Anforderungen

### Anlieferung

| Punkt | Vorgabe |
| --- | --- |
| Format | JPEG oder TIFF, unbearbeitet zusätzlich als RAW |
| Farbraum | sRGB (kein Adobe RGB — sonst wirken Farben im Browser flau) |
| Auflösung | längste Kante mindestens 3000 px |
| Beschnitt | ungeschnitten liefern, Beschnitt erfolgt im Layout |
| Benennung | `jh-<motiv>-<nummer>.jpg`, klein, ohne Umlaute |
| Retusche | zurückhaltend; Haut nicht glätten, Farben nicht verschieben |

### Aufbereitung für die Website

`next/image` erzeugt AVIF und WebP automatisch. Anzulegen sind nur die
Ausgangsdateien in `public/bilder/`.

Konfigurierte Breiten: 420, 640, 828, 1080, 1280, 1600, 1920 px.

| Einsatz | Ausgangsbreite | Zielgröße nach Umwandlung |
| --- | --- | --- |
| Portrait im Kopfbereich | 1600 px | ≤ 150 KB |
| Bild in Textbreite | 1280 px | ≤ 120 KB |
| Detail, quadratisch | 800 px | ≤ 60 KB |
| Einzelportrait Team | 600 px | ≤ 45 KB |

Verbindliche Einbindung:

```tsx
import Image from 'next/image'

<Image
  src="/bilder/jh-portrait-01.jpg"
  alt="Jasmina Hodzic an ihrem Schreibtisch, im Gespräch"
  width={1600}
  height={2000}
  sizes="(min-width: 64rem) 40vw, 100vw"
  priority          // nur beim Bild über der Falz, höchstens eins pro Seite
/>
```

`width` und `height` sind Pflicht — sie verhindern Layout-Sprünge (CLS).

---

## 4. Alternativtexte

**Regel:** Der Alternativtext beschreibt, was zu sehen ist und was es im
Zusammenhang bedeutet — nicht, was das Bild ist.

| Falsch | Richtig |
| --- | --- |
| „Bild“, „Foto“, „Portrait“ | „Jasmina Hodzic im Gespräch mit einer Mandantin, Unterlagen auf dem Tisch“ |
| „Steuerberaterin München Steuerberatung Kanzlei“ (Keywords) | „Jasmina Hodzic erklärt ein Dokument, Nahaufnahme der Hände“ |
| Wiederholung der Bildunterschrift | ergänzt die Bildunterschrift |

Weitere Regeln:

- Rein dekorative Bilder: `alt=""` — nicht weglassen.
- Kein Text in Bildern, der Information trägt. Wo unvermeidbar: derselbe Text
  auch als echter Text auf der Seite.
- Portraits: Name plus Situation, keine Beschreibung des Aussehens.
- Alternativtexte auf Deutsch, auf `/bhs` in der Seitensprache.

Die Alternativtexte werden gemeinsam mit der Bildlieferung geschrieben und in
`src/content/` neben dem Bildpfad hinterlegt — nicht in der Komponente.

---

## 5. Rechte

Vor der Verwendung schriftlich klären:

- [ ] Nutzungsrechte für Website, zeitlich und räumlich unbegrenzt
- [ ] Nutzung auch für Social Media und Print
- [ ] Recht zur Bearbeitung (Beschnitt, Umwandlung, Farbanpassung)
- [ ] Nennung des Fotografen: erforderlich? Wenn ja, wo?
- [ ] Einverständnis aller abgebildeten Personen (Mitarbeitende, Dritte)
- [ ] Bei Mitarbeitenden: Regelung für den Fall des Austritts
- [ ] Übertragbarkeit bei einem Betreiberwechsel

Ergebnis in `photography` freigeben und die Vereinbarung mit den Projektunterlagen
aufbewahren.

---

## 6. Bis dahin

Die Website funktioniert ohne Bilder — bewusst so gebaut: Der Kopfbereich lebt
von Typografie und der Signatur-Grafik, die Vertrauensbausteine von
überprüfbaren Aussagen, die Leistungsseiten von Struktur.

Wenn Bilder kommen, sind die Plätze bereits vorgesehen: Kopfbereich der
Personenseite, Zitatabschnitt der Startseite, digitale Zusammenarbeit,
Zwischenflächen der Bereichsseiten. Nichts muss umgebaut werden.
