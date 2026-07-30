import { NextResponse, type NextRequest } from 'next/server'
import { findRedirect, isGone } from '@/lib/legacy-urls'

/**
 * Behandlung aller Altbestands-URLs an einer Stelle.
 *
 * 1. Inhaltlich weiterverwendbare Alt-URLs -> 301 auf die neue Entsprechung.
 * 2. Nachgewiesene Demo-URLs -> 410 Gone.
 *
 * Warum hier und nicht ueber `redirects()` in next.config.ts:
 *
 *  - Statuscode: `permanent: true` erzeugt in Next.js einen 308. Fachlich
 *    gefordert und von Suchmaschinen erwartet ist ein 301. Hier wird der
 *    Statuscode exakt gesetzt.
 *  - Keine Ketten: Die alten WordPress-URLs endeten auf einen Schraegstrich.
 *    Ueber next.config wuerde erst die Slash-Normalisierung greifen und dann
 *    die Weiterleitung — zwei Sprunge. Der Proxy laeuft davor und leitet
 *    `/ueber-uns/` in einem Schritt auf das Ziel.
 *  - Eine Quelle: 301 und 410 stehen zusammen und stammen aus derselben
 *    Datenbasis (src/lib/legacy-urls.ts).
 *
 * Warum 410 und nicht 404: 410 sagt Suchmaschinen ausdruecklich, dass die
 * Ressource dauerhaft entfernt wurde. Google entfernt 410-URLs in der Regel
 * schneller aus dem Index als 404-URLs. Eine Weiterleitung waere hier falsch,
 * weil es keine inhaltliche Entsprechung gibt: Es handelt sich um Inhalte
 * einer erfundenen Unternehmensberatung.
 *
 * Die 410-Antwort ist bewusst eine lesbare HTML-Seite, damit auch menschliche
 * Besucher aus alten Links einen Weg zurueck in die Website finden.
 */
export function proxy(request: NextRequest) {
  const { pathname, search, origin } = request.nextUrl

  /** 301 auf ein Ziel, Query-Parameter aus Kampagnen-Links bleiben erhalten. */
  const permanent = (to: string) => {
    const target = new URL(to, origin)
    target.search = search
    return NextResponse.redirect(target, 301)
  }

  // 1. Inhaltlich weiterverwendbare Alt-URL.
  const redirect = findRedirect(pathname)
  if (redirect) return permanent(redirect.to)

  // 2. Demo-URL ohne Entsprechung.
  const gone = isGone(pathname)

  // 3. Abschliessenden Schraegstrich normalisieren — aber erst nach den
  //    Altbestandsregeln, damit `/ueber-uns/` in einem Schritt auf `/kanzlei`
  //    fuehrt und nicht ueber `/ueber-uns`.
  if (!gone && pathname.length > 1 && pathname.endsWith('/')) {
    return permanent(pathname.replace(/\/+$/, ''))
  }

  if (!gone) return NextResponse.next()

  const body = `<!doctype html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Seite dauerhaft entfernt — Kanzlei Jasmina Hodzic</title>
<style>
  :root { color-scheme: light }
  body { margin:0; background:#FBFAF6; color:#101918;
    font:400 1.0625rem/1.7 ui-sans-serif, system-ui, -apple-system, "Segoe UI", Arial, sans-serif;
    display:grid; place-items:center; min-height:100vh; padding:2rem }
  main { max-width:44rem }
  p.eyebrow { font-size:.875rem; letter-spacing:.06em; text-transform:uppercase;
    color:#8E4A31; font-weight:600; margin:0 0 .75rem }
  h1 { font-size:clamp(1.75rem,1.4rem + 1.4vw,2.375rem); line-height:1.15;
    letter-spacing:-.01em; margin:0 0 1rem; font-weight:600 }
  a { color:#173A37; text-decoration:underline; text-underline-offset:3px }
  a:focus-visible { outline:3px solid #B76548; outline-offset:2px; border-radius:2px }
  ul { padding-left:1.1rem }
  li { margin-bottom:.35rem }
</style>
</head>
<body>
<main>
  <p class="eyebrow">410 — Dauerhaft entfernt</p>
  <h1>Diese Seite gehört nicht zum Angebot der Kanzlei.</h1>
  <p>Der aufgerufene Inhalt stammt aus einer Vorlage, die beim Aufbau der früheren
  Website verwendet wurde. Er wurde dauerhaft entfernt und hat keine Entsprechung.</p>
  <p>Diese Seiten helfen weiter:</p>
  <ul>
    <li><a href="/">Startseite</a></li>
    <li><a href="/leistungen">Leistungen im Überblick</a></li>
    <li><a href="/kanzlei">Über die Kanzlei</a></li>
    <li><a href="/kontakt">Kontakt</a></li>
  </ul>
</main>
</body>
</html>`

  return new NextResponse(body, {
    status: 410,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'x-robots-tag': 'noindex, nofollow',
      'cache-control': 'public, max-age=3600',
    },
  })
}

export const config = {
  matcher: [
    /*
     * Nur Dokument-Anfragen pruefen. Statische Assets, Bilder und der
     * API-Endpunkt bleiben unberuehrt.
     */
    '/((?!_next/|api/|favicon|icon|apple-icon|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|svg|webp|avif|woff2|ico|xml|txt)$).*)',
  ],
}
