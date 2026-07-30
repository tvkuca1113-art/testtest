# Analytics — Plan

**Stand: Es ist keine Reichweitenmessung eingerichtet.** Ohne Konfiguration wird
kein Analyseskript ausgeliefert und **kein Einwilligungshinweis angezeigt** — es
gibt nichts einzuwilligen.

Das ist eine bewusste Voreinstellung. Eine Kanzlei mit wenigen hundert Besuchen
pro Monat gewinnt aus einer Messung wenig, zahlt aber mit einem
Einwilligungsdialog, den jeder Besucher wegklicken muss.

---

## 1. Wenn gemessen werden soll

Anforderungen: selbst gehostet oder in der EU, ohne geräteübergreifende
Wiedererkennung, ohne Weitergabe an Werbenetzwerke, mit Vertrag nach Art. 28
DSGVO. Geeignet: **Plausible Community Edition** (selbst gehostet) oder
**Umami** (selbst gehostet).

**Ausgeschlossen:** Google Analytics, Google Tag Manager, Meta-Pixel,
Hotjar, Clarity und vergleichbare Dienste. `npm run launch:check` meldet einen
Google-Dienst in der Analytics-Konfiguration als Startblocker.

Einrichtung:

```bash
NEXT_PUBLIC_ANALYTICS_PROVIDER=plausible
NEXT_PUBLIC_ANALYTICS_SCRIPT_URL=https://stats.eigene-domain.de/js/script.js
NEXT_PUBLIC_ANALYTICS_SITE_ID=steuerberaterin-hodzic.de
```

Danach erscheint der Einwilligungshinweis, und das Skript wird erst nach
Einwilligung erzeugt — beim Widerruf wieder entfernt (`src/components/consent/`).

Ergänzen: Abschnitt „Reichweitenmessung“ in `src/content/legal.ts` mit Anbieter,
Zweck, Rechtsgrundlage und Speicherdauer; Eintrag in
`docs/14-dienste-inventar.md`.

---

## 2. Was gemessen werden sollte

Wenige Kennzahlen, die zu Entscheidungen führen. Alles andere ist Beschäftigung.

### Seitenaufrufe

Aussagekräftig sind vier Gruppen:

| Gruppe | Frage |
| --- | --- |
| Startseite | Kommen Besucher überhaupt an? |
| Bereichsseiten | Welche Zielgruppe überwiegt? |
| Leistungsseiten | Welche Themen tragen? |
| `/kontakt` | Wie viele gelangen bis zur Anfrage? |

### Ereignisse

| Ereignis | Auslöser | Erkenntnis |
| --- | --- | --- |
| `anfrage_abgesendet` | erfolgreiche Antwort des Formularendpunkts | Zahl der Anfragen |
| `anfrage_art` | mit der gewählten Anliegenart als Merkmal | Welche Zielgruppe fragt an? |
| `navigator_auswahl` | Klick in der Situationsauswahl | Findet der Einstieg statt? |
| `telefon_klick` | Klick auf eine `tel:`-Verbindung | Anrufe statt Formular |
| `wissen_gelesen` | Aufruf eines Beitrags | Trägt der Wissensbereich? |

**Nicht messen:** Verweildauer je Absatz, Scrolltiefe in Stufen, Mausbewegungen,
Sitzungsaufzeichnungen. Für eine Kanzlei mit vertraulichen Sachverhalten wäre
das unangemessen — Formularinhalte dürfen ohnehin niemals in eine Messung
gelangen.

### Umsetzung eines Ereignisses

Nur nach Einwilligung senden:

```ts
import { readConsent } from '@/lib/consent'

function melden(name: string, merkmale?: Record<string, string>) {
  if (readConsent()?.statistics !== true) return
  const plausible = (window as { plausible?: (n: string, o?: unknown) => void }).plausible
  plausible?.(name, merkmale ? { props: merkmale } : undefined)
}
```

Beim Formular ausschließlich die **Art** des Anliegens übermitteln — niemals
Name, E-Mail oder Beschreibung.

---

## 3. Auswertung ohne Analytics

Bis eine Messung eingerichtet ist, gibt es belastbare Quellen:

| Quelle | Was sie zeigt |
| --- | --- |
| **Search Console** | Suchanfragen, Klicks, Positionen, indexierte Seiten — ohne Einwilligung, weil serverseitig |
| **Server-Logs** | Aufrufe, Statuscodes, verbleibende 404 |
| **Eingehende Anfragen** | Die eigentliche Zielgröße. Art des Anliegens ist im Formular erfasst |
| **Telefonate** | Kurz notieren, worauf der Anruf zurückgeht |

Für die ersten Monate genügt das. Die wichtigste Zahl — Anfragen pro Monat und
ihre Art — steht ohnehin im Postfach.

---

## 4. Monatlicher Blick (15 Minuten)

1. Search Console: Suchanfragen — passen sie zu den Zielbegriffen?
2. Search Console: Seiten — bleiben Demo-URLs draußen?
3. Anfragen: Anzahl und Art im Vergleich zum Vormonat.
4. Eine Frage: Welche Seite hat gefehlt? Daraus entsteht der nächste
   Wissensbeitrag.
