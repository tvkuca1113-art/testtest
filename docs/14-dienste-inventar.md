# Inventar der Dienste Dritter

**Stand: Die Website lädt zur Laufzeit keine Ressource von einem fremden Host.**
Technisch geprüft über `npm run audit:links` (Befund „extern“: 0) und über die
Content-Security-Policy, die Fremdhosts unterbindet.

---

## 1. Zur Laufzeit eingebundene Dienste

| Dienst | Zweck |
| --- | --- |
| — | keiner |

Kein Google Fonts, kein Google Analytics, kein Tag Manager, kein Meta-Pixel,
keine eingebettete Karte, kein Video-Embed, kein Social-Embed, kein
Consent-Dienst, kein Chat, kein Bewertungs-Widget, kein CDN eines Dritten,
kein Schriftdienst.

Verweise auf Facebook und Instagram sind **einfache Links**. Erst der Klick
überträgt Daten; das steht so auf der Seite.

---

## 2. Erforderlich für den Betrieb

| Rolle | Anbieter | Status | Was zu klären ist |
| --- | --- | --- | --- |
| **Hosting** | offen | ⚠ | Anbieter, Serverstandort, Vertrag nach Art. 28 DSGVO, Speicherdauer der Logs → `hosting` freigeben, Datenschutzerklärung ergänzen |
| **E-Mail-Zustellung des Formulars** | offen | ⚠ | SMTP oder Webhook; bei einem Dienstleister: Vertrag nach Art. 28 DSGVO |
| **Domain und DNS** | vorhanden | ✔ | keine Datenverarbeitung im Sinne der DSGVO |

Diese beiden offenen Punkte sind Startblocker (`docs/08`, A5 und F3).

---

## 3. Nur zur Entwicklungszeit

Diese Pakete erreichen den Browser nicht und sind keine Auftragsverarbeitung:

| Paket | Zweck |
| --- | --- |
| `next`, `react`, `react-dom` | Framework, im Build gebündelt |
| `typescript`, `@types/*` | Typprüfung |
| `eslint`, `eslint-config-next` | statische Prüfung |
| `prettier` | Formatierung |
| `@fontsource-variable/*` | Quelle der Schriftdateien; ausgeliefert werden die eingecheckten `woff2`-Dateien |

`nodemailer` ist optional und wird nur benötigt, wenn `MAIL_TRANSPORT=smtp`
gesetzt ist. Das Paket wird zur Laufzeit dynamisch geladen und ist absichtlich
keine feste Abhängigkeit.

**Keine Laufzeit-Abhängigkeit außer dem Framework selbst.** Eine
Validierungsbibliothek war zunächst eingebunden; sie kostete 299 KB
Browser-JavaScript und wurde durch eine eigene, getestete Prüffunktion ersetzt.

---

## 4. Was bei einer Erweiterung zu tun ist

Vor dem Einbinden eines Dienstes fünf Fragen — und die dritte entscheidet:

1. Welchen belegbaren Nutzen bringt er?
2. Welche Daten verlassen dabei die eigene Infrastruktur?
3. **Geht es auch ohne?** (Karte → Adresse plus Link. Bewertungen → Zitate lokal
   hinterlegen. Schriften → selbst hosten.)
4. Ist ein Vertrag nach Art. 28 DSGVO möglich?
5. Ist eine Einwilligung erforderlich — und wird sie wirklich vorher eingeholt?

Wird ein Dienst eingebunden, sind **alle vier** Schritte nötig:

1. Eintrag in dieser Tabelle
2. Abschnitt in `src/content/legal.ts` (Datenschutzerklärung)
3. Kategorie in den Cookie-Einstellungen, sofern einwilligungsbedürftig
4. Host in der CSP in `next.config.ts` freigeben

Ohne Schritt 4 wird der Dienst vom Browser blockiert. Das ist Absicht: Die CSP
ist die technische Absicherung dafür, dass niemand versehentlich ein
Fremdskript einbaut.

---

## 5. Geprüfte Sicherheitskopfzeilen

| Kopfzeile | Wert |
| --- | --- |
| `Content-Security-Policy` | `default-src 'self'`, `frame-src 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'` |
| `Strict-Transport-Security` | `max-age=63072000; includeSubDomains; preload` |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | Kamera, Mikrofon, Standort, Zahlung, USB abgeschaltet |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Cross-Origin-Resource-Policy` | `same-origin` |

`style-src` und `script-src` enthalten `'unsafe-inline'`, weil Next.js
kritisches CSS und den Bootstrap-Payload inline ausliefert. Eine Nonce-basierte
CSP würde jede Seite dynamisch machen und die Auslieferung verschlechtern. Da
keinerlei Fremdskript eingebunden ist und `default-src`, `frame-src`,
`object-src` und `form-action` gesperrt sind, ist das Restrisiko bewusst
akzeptiert. Begründung steht auch im Quellcode (`next.config.ts`).
