# Search Console und Bing Webmaster Tools

Ziel: Die entfernten Demo-URLs verschwinden zügig aus dem Index, die neuen
Seiten kommen zügig hinein.

---

## Teil 1 — Google Search Console

### 1. Property einrichten

**Domain-Property** wählen (nicht URL-Präfix), damit `http`, `https`, `www` und
Subdomains gemeinsam erfasst sind. Bestätigung über einen DNS-TXT-Eintrag.

Kein Verifizierungs-Meta-Tag im Code hinterlegen — die Kennung würde im
Repository liegen. Deshalb enthält `src/lib/seo.ts` bewusst kein
`google-site-verification`.

### 2. Sitemap einreichen

`Sitemaps` → `https…/sitemap.xml`. Erwartet werden 38 URLs (Stand vor den
Freigaben). Nach jeder Freigabe wächst die Zahl — dann erneut einreichen.

### 3. Demo-URLs entfernen — der wichtigste Schritt

Die alte Website hatte Inhalte einer erfundenen Unternehmensberatung im Index.
Die neue Website antwortet darauf mit **410 Gone**. Google entfernt solche URLs
in der Regel innerhalb von Tagen bis Wochen von selbst — beschleunigen lässt es
sich so:

**a) Vorübergehende Entfernung beantragen** (`Entfernen` → `Neuer Antrag`) für:

```
/careers/
/2023/07/27/expert-manager-machine-learning-ai-engineer/
/portfolio-management/
/asset-allocation/
/risk-management/
/wealth-preservation/
/investment-planning/
/retirement-planning/
/education-planning/
/financial-planning/
/tax-and-estate-planning/
/category/financial-servies/
```

Für Bereiche mit vielen Unterseiten die Option „Alle URLs mit diesem Präfix
entfernen“ nutzen: `/careers/`, `/jobs/`, `/elementor_library/`.

Die Entfernung wirkt etwa sechs Monate. Sie ist ein Werkzeug für Eile — die
dauerhafte Wirkung kommt vom 410.

**b) URL-Prüfung** für jede der oben genannten URLs ausführen. Erwartet wird
„URL ist nicht auf Google“ beziehungsweise ein gemeldeter 410. Solange dort noch
200 steht, ist die Umstellung nicht durchgedrungen — dann Auslieferung prüfen.

**c) Nach 14 und 30 Tagen** unter `Seiten` prüfen:

- „Nicht gefunden (404)“ und „Gelöscht (410)“ sollten die Demo-URLs enthalten
- „Weitergeleitet“ sollte `/ueber-uns/`, `/our-people/` und weitere enthalten
- „Indexiert“ sollte auf die neuen Seiten umschwenken

### 4. Neue Seiten anmelden

`URL-Prüfung` → `Indexierung beantragen` für:

```
/
/leistungen
/unternehmen
/privatpersonen
/internationales-steuerrecht
/kanzlei/jasmina-hodzic
/kontakt
```

Die übrigen Seiten folgen über die Sitemap und die interne Verlinkung. Mehr als
etwa zehn Anmeldungen pro Tag sind nicht sinnvoll.

### 5. Weiterleitungen prüfen

Unter `Seiten` → `Weitergeleitet` stichprobenartig kontrollieren, dass **eine**
Weiterleitung genügt. Erwartet wird 301 direkt auf das Ziel, keine Kette. Die
Umsetzung ist darauf ausgelegt (siehe `docs/07-redirect-map.md`).

### 6. Weitere Berichte

| Bericht | Worauf achten |
| --- | --- |
| Core Web Vitals | Feldwerte erscheinen nach 28 Tagen; Zielwerte in `docs/11` |
| Nutzerfreundlichkeit auf Mobilgeräten | keine Befunde erwartet |
| Erweiterungen → Breadcrumbs | sollten erkannt werden |
| Erweiterungen → FAQ | nur auf `/` und `/wissen/faq` |
| Sicherheitsprobleme | leer |
| Manuelle Maßnahmen | leer |
| Links | interne Verlinkung plausibel |

---

## Teil 2 — Bing Webmaster Tools

1. Property anlegen — der Import aus der Search Console ist der schnellste Weg.
2. Sitemap einreichen.
3. `URL-Entfernung` (Block URLs) für die oben genannten Demo-URLs.
4. `URL-Übermittlung` für die sieben Kernseiten.
5. Einmal `Site Scan` laufen lassen — findet zuverlässig doppelte Titel und
   fehlende Descriptions. Erwartet: keine Befunde.
6. `IndexNow` ist optional. Bei einer Website mit wenigen Änderungen pro Monat
   kein nennenswerter Vorteil.

---

## Teil 3 — Zeitplan

| Zeitpunkt | Aufgabe |
| --- | --- |
| Starttag | Property prüfen, Sitemap einreichen, Kernseiten anmelden |
| Tag 1 | Entfernungsanträge für Demo-URLs stellen |
| Tag 3 | URL-Prüfung für 10 Demo-URLs — kommt der 410 an? |
| Tag 7 | Abdeckungsbericht ansehen; unerwartete 404 klären |
| Tag 14 | Weiterleitungen auf Ketten prüfen; erste Suchanfragen ansehen |
| Tag 30 | Vollständiger Durchgang (`docs/16-30-tage-plan.md`) |
| danach | monatlich: Abdeckung, Suchanfragen, Core Web Vitals |

---

## Wenn etwas nicht funktioniert

**Demo-URLs bleiben im Index.** Prüfen, ob die URL wirklich 410 liefert:

```bash
curl -s -o /dev/null -w "%{http_code}\n" https://steuerberaterin-hodzic.de/careers/
```

Kommt 200, greift `src/proxy.ts` in der Produktion nicht — bei statischem
Export läuft kein Proxy. Dann müssen 410 und 301 auf der Serverebene
eingerichtet werden (siehe `docs/17-deployment.md`).

**Neue Seiten werden nicht indexiert.** In der URL-Prüfung nachsehen, ob
`noindex` gemeldet wird. `/bhs`, `/unternehmen-gruenden` und
`/wissen/porezna-kafa` sind absichtlich `noindex`, bis die Freigabe erteilt ist.

**Weiterleitung wird als Kette gemeldet.** Prüfen, ob eine zusätzliche
Weiterleitung auf Serverebene (Hosting, CDN, `www`-Umschreibung) davorliegt.
