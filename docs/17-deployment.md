# Auslieferung

## 1. Anforderungen

| Anforderung | Wert |
| --- | --- |
| Node.js | ≥ 20.9 |
| Build | `npm ci && npm run build` |
| Start | `npm run start` (Standardport 3000) |
| Speicher | 512 MB genügen |

**Wichtig:** Die Website benötigt eine Node-Laufzeit — kein reines
Static-Hosting. Zwei Bestandteile brauchen einen Server:

1. `src/proxy.ts` — die 301-Weiterleitungen und 410-Antworten für Alt-URLs
2. `src/app/api/anfrage` — der Formularendpunkt

Die 47 Seiten selbst sind statisch vorgebaut und werden aus dem Cache
ausgeliefert.

---

## 2. Empfohlener Weg

Jede Plattform mit Node-Unterstützung ist geeignet. Für eine deutsche Kanzlei
sprechen zwei Punkte für einen **Anbieter mit Serverstandort in der EU**:
kürzere Latenz für Besucher aus München und eine einfachere Datenschutzlage
(Auftragsverarbeitung, keine Drittlandübermittlung).

Geeignet sind unter anderem Hetzner, IONOS, netcup oder ein vergleichbarer
EU-Anbieter — bei einem eigenen Server hinter einem Reverse Proxy.

### Beispiel: eigener Server mit systemd und Caddy

```ini
# /etc/systemd/system/kjh-website.service
[Unit]
Description=Website Kanzlei Jasmina Hodzic
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/var/www/kjh
Environment=NODE_ENV=production
EnvironmentFile=/etc/kjh-website.env
ExecStart=/usr/bin/node node_modules/next/dist/bin/next start
Restart=always
RestartSec=5
# Härtung
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=strict
ProtectHome=true
ReadWritePaths=/var/www/kjh/.next

[Install]
WantedBy=multi-user.target
```

```caddyfile
steuerberaterin-hodzic.de {
    encode zstd gzip
    reverse_proxy 127.0.0.1:3000
}

# Eine kanonische Hostform. Die zweite leitet dauerhaft weiter.
www.steuerberaterin-hodzic.de {
    redir https://steuerberaterin-hodzic.de{uri} permanent
}
```

Caddy stellt TLS automatisch bereit. `encode` ist wichtig: Ohne Komprimierung
wächst die Startseite von 26 KB auf 157 KB.

`/etc/kjh-website.env` mit `chmod 600` und Eigentümer `root`:

```bash
NEXT_PUBLIC_SITE_URL=https://steuerberaterin-hodzic.de
MAIL_TRANSPORT=smtp
MAIL_TO=info@steuerberaterin-hodzic.de
MAIL_FROM=website@steuerberaterin-hodzic.de
SMTP_HOST=…
SMTP_PORT=587
SMTP_USER=…
SMTP_PASS=…
```

**`NEXT_PUBLIC_*`-Variablen werden beim Build eingebacken.** Eine Änderung
erfordert einen neuen Build, kein bloßes Neustarten.

### Ablauf einer Aktualisierung

```bash
cd /var/www/kjh
git pull
npm ci
npm run check          # bricht ab, wenn etwas nicht stimmt
npm run build
sudo systemctl restart kjh-website
BASE=https://steuerberaterin-hodzic.de npm run audit:links
```

---

## 3. Alternative: Plattform-Hosting

Funktioniert ohne Anpassung, weil Proxy und Route-Handler unterstützt werden.
Zu beachten:

- Serverregion auf Europa (Frankfurt) stellen.
- Auftragsverarbeitungsvertrag abschließen und in `docs/14` sowie in der
  Datenschutzerklärung eintragen.
- `NEXT_PUBLIC_*` als Build-Variablen setzen, Geheimnisse als Laufzeitvariablen.
- Vorschau-Deployments vor Suchmaschinen schützen (Zugriffsschutz), sonst
  entstehen doppelte Inhalte.

---

## 4. Wenn nur statisches Hosting möglich ist

Dann muss `output: 'export'` gesetzt werden — mit zwei Folgen:

1. **Der Formularendpunkt fällt weg.** Das Formular braucht einen Ersatz
   (eigener Endpunkt auf einem anderen Host, in der CSP freizugeben und in der
   Datenschutzerklärung zu benennen).
2. **Der Proxy läuft nicht.** 301 und 410 müssen auf Serverebene eingerichtet
   werden. Andernfalls bleiben die Demo-URLs erreichbar und im Index — das würde
   das Hauptziel des Relaunches verfehlen.

Beispiel für Apache:

```apacheconf
Redirect 301 /ueber-uns/ /kanzlei
Redirect 301 /our-people/ /kanzlei/team
Redirect 410 /careers
Redirect 410 /portfolio-management
```

Die vollständige Liste steht in `docs/07-redirect-map.md`, erzeugt aus
`src/lib/legacy-urls.ts`. **Diese Variante wird nicht empfohlen**, weil die
Redirect-Regeln dann doppelt gepflegt werden müssen und die Tests sie nicht mehr
abdecken.

---

## 5. Nach jeder Auslieferung prüfen

```bash
curl -sI https://steuerberaterin-hodzic.de | grep -iE \
  'content-security-policy|strict-transport|x-frame|referrer-policy'
curl -s -o /dev/null -w '%{http_code}\n' https://steuerberaterin-hodzic.de/careers/   # 410
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' \
  https://steuerberaterin-hodzic.de/ueber-uns/                                        # 301
BASE=https://steuerberaterin-hodzic.de npm run audit:links
```

---

## 6. Sicherung

| Was | Wie oft | Wo |
| --- | --- | --- |
| Quellcode und Inhalte | mit jedem Commit | Git-Repository |
| Umgebungsvariablen | bei Änderung | Passwortverwaltung, nicht im Repository |
| Formularanfragen | fortlaufend | im E-Mail-Postfach der Kanzlei |
| Alte Website | **vor der Umschaltung** | einmalig, außerhalb des Servers |

Der Inhalt liegt vollständig im Repository — es gibt keine Datenbank, die
gesichert werden müsste. Ein `git clone` genügt, um die Website neu aufzubauen.
