# Phase 6 — SEO

Alle Metadaten liegen je Seite an **einer** Stelle: im `seo`-Objekt der
Inhaltsdatei. Daraus erzeugt [`src/lib/seo.ts`](../src/lib/seo.ts) Titel,
Description, Canonical, Robots-Angabe und Open Graph. Titel und Canonical können
dadurch nicht auseinanderlaufen.

---

## 1. Keyword-Zuordnung

Je Seite: Suchintention, Fokusbegriff, unterstützende Begriffe. Vollständig in
den Inhaltsdateien; hier die Übersicht.

### Übergreifend

| Seite | Fokusbegriff | Intention |
| --- | --- | --- |
| `/` | Steuerberaterin München | Kanzlei finden, Zuständigkeit erkennen |
| `/leistungen` | Leistungen Steuerberatung München | Umfang überblicken |
| `/digitale-zusammenarbeit` | digitale Steuerberatung München | Ablauf und Sicherheit verstehen |
| `/kanzlei/jasmina-hodzic` | Jasmina Hodzic Steuerberaterin | Person prüfen |
| `/kontakt` | Steuerberaterin München Kontakt | Kontakt aufnehmen |

### Unternehmen

| Seite | Fokusbegriff |
| --- | --- |
| `/unternehmen` | Steuerberater für Unternehmen München |
| `…/laufende-steuerberatung` | laufende Steuerberatung München |
| `…/finanzbuchhaltung` | Finanzbuchhaltung München |
| `…/lohnbuchhaltung` | Lohnbuchhaltung München |
| `…/jahresabschluss-und-steuererklaerungen` | Jahresabschluss Steuerberater München |
| `…/betriebswirtschaftliche-beratung` | betriebswirtschaftliche Beratung München |
| `…/steuerplanung` | Steuerplanung Unternehmen München |
| `…/umstrukturierung-und-umwandlung` | Umstrukturierung Steuerberater |

### Privat

| Seite | Fokusbegriff |
| --- | --- |
| `/privatpersonen` | Steuerberatung Privatpersonen München |
| `…/einkommensteuer` | Steuerberater Einkommensteuer München |
| `…/internationaler-sachverhalt` | Steuerberater internationales Steuerrecht Privatpersonen München |
| `…/erbschaft-und-schenkung` | Erbschaftsteuer Steuerberater München |
| `…/vermoegensuebertragung` | Vermögensübertragung Steuerberatung München |

### International

| Seite | Fokusbegriff |
| --- | --- |
| `/internationales-steuerrecht` | internationales Steuerrecht München |
| `…/grenzueberschreitende-sachverhalte` | grenzüberschreitende Sachverhalte Steuerberatung |
| `…/doppelbesteuerungsabkommen` | Doppelbesteuerungsabkommen Beratung |
| `…/compliance-und-reporting` | internationale Steuer-Compliance Beratung |
| `…/international-mobile-personen` | Steuerberatung Zuzug Wegzug Deutschland |
| `…/unternehmen-mit-auslandsbezug` | Steuerberatung Unternehmen Auslandsbezug München |

### Nach Freigabe

| Seite | Fokusbegriff | Freigabe |
| --- | --- | --- |
| `/unternehmen-gruenden` | Steuerberater Unternehmensgründung München | `companyFormationService` |
| `/bhs` | porezni savjetnik Njemačka | `bhsPagePublished` + `languagesBhs` |
| `/wissen/porezna-kafa` | porezi u Njemačkoj objašnjeno | `poreznaKafa` |

### Kein Keyword-Stuffing

Der Fokusbegriff steht in Titel, Description und H1-Umfeld — nicht wiederholt im
Fließtext. Die Texte sind für Lesende geschrieben. Suchbegriffe wie
„Steuerberater Bosnisch München“ sind vorgemerkt, werden aber erst nach
Bestätigung der Beratungssprachen verwendet.

---

## 2. Technische Umsetzung

| Punkt | Umsetzung |
| --- | --- |
| Titel | ≤ 65 Zeichen, eindeutig (Test + QA-Lauf) |
| Description | 70–170 Zeichen, eindeutig |
| Canonical | absolut, selbstbezüglich, aus `NEXT_PUBLIC_SITE_URL` |
| H1 | genau eine je Seite (QA-Lauf) |
| Überschriftenfolge | lückenlos, keine Sprünge (QA-Lauf) |
| Interne Links | Breadcrumbs, „Verwandte Themen“ auf jeder Leistungsseite, Hub-Verlinkung in beide Richtungen |
| Open Graph | je Seite, mit eigenem Titel für die Startseite |
| Sitemap | aus dem Inhalt erzeugt; `noindex`-Seiten fehlen dort zwangsläufig |
| robots.txt | erlaubt alles außer `/api/` und `/cookie-einstellungen` |
| Indexierung | pro Seite entschieden (`seo.index`) |

Wichtig zu robots.txt: Die entfernten Demo-URLs sind **nicht** gesperrt. Sie
sollen gecrawlt werden, damit Suchmaschinen den 410 sehen und die URLs aus dem
Index nehmen. Ein `Disallow` würde genau das verhindern.

---

## 3. Strukturierte Daten

Global im Layout, einmal und widerspruchsfrei:

| Typ | Inhalt |
| --- | --- |
| `ProfessionalService` + `AccountingService` | Name, Anschrift, Telefon, E-Mail, Öffnungszeiten, Sprachen, `areaServed` |
| `Person` | Jasmina Hodzic, `jobTitle`, `knowsAbout`, `hasCredential` |
| `WebSite` | Sprache, Herausgeber |

Je Seite: `BreadcrumbList` (Leistungs- und Unterseiten), `Service`
(Leistungsseiten), `Article` (Beiträge), `FAQPage` (nur wo Fragen sichtbar
stehen).

**Bewusst nicht enthalten:**

- kein `aggregateRating` und kein `review` — keine verifizierten Bewertungen
- kein `numberOfEmployees` — Teamgröße unbestätigt
- kein `image` bei Artikeln — keine freigegebenen Aufnahmen
- kein `priceRange` — Vergütung richtet sich nach der StBVV

`availableLanguage` und `areaServed` folgen automatisch dem Freigabestand:
Ohne Bestätigung steht dort nur Deutsch und die Stadt München.

---

## 4. Lokales SEO

| Punkt | Status |
| --- | --- |
| NAP einheitlich | ✔ eine Quelle: `practice` in `src/content/site.ts` |
| Telefon in E.164 | ✔ `+4989541990940`, ziffernidentisch zur Anzeige (Test) |
| Öffnungszeiten maschinenlesbar | ✔ `openingHoursSpecification` |
| Ort im Titel der Kernseiten | ✔ „München“ |
| Anfahrt ohne Karteneinbettung | ✔ Adresse + Link |
| Google-Unternehmensprofil | offen — abgleichen |

### Abgleich mit dem Google-Unternehmensprofil

Vor dem Start prüfen, dass **zeichengleich** übereinstimmen:

1. Name: `Jasmina Hodzic Steuerkanzlei`
2. Anschrift: `Mühlthaler Str. 91c, 81475 München`
3. Telefon: `+49 89 541990940`
4. Website: die neue URL
5. Öffnungszeiten: Mo–Do 09:00–16:00, Fr 09:00–13:00
6. Kategorie: Steuerberater

**Besonders wichtig:** Sicherstellen, dass im Profil nicht die Adresse
`Appenzeller Str. 106` steht. Die gehört zur Beratungsstelle des
Lohnsteuerhilfevereins (siehe `docs/01-audit.md`, 2.2). Zwei Auftritte mit
gemischten Adressen schaden der lokalen Auffindbarkeit beider.

Weitere Verzeichnisse mit denselben Daten prüfen: Bing Places, Apple Business
Connect, das Steuerberater-Verzeichnis der Kammer, Branchenverzeichnisse.

---

## 5. Checkliste

**Vor dem Start**

- [ ] `NEXT_PUBLIC_SITE_URL` gesetzt (mit `https://`)
- [ ] `npm run launch:check` ohne Startblocker
- [ ] `npm run audit:links` ohne Befunde
- [ ] `/sitemap.xml` und `/robots.txt` erreichbar und plausibel
- [ ] Titel und Descriptions stichprobenweise gelesen (nicht nur gemessen)
- [ ] Crawl der alten Seite ausgeführt, Redirect-Map ergänzt
- [ ] Google-Unternehmensprofil abgeglichen

**Nach dem Start**

- [ ] Search Console und Bing Webmaster Tools eingerichtet (`docs/06`)
- [ ] Sitemap eingereicht
- [ ] Entfernung der Demo-URLs beantragt
- [ ] Wichtigste Seiten zur Indexierung angemeldet
- [ ] Strukturierte Daten im Rich-Results-Test geprüft
- [ ] Nach 14 Tagen: Abdeckungsbericht auf 410/404 durchsehen
