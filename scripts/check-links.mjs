#!/usr/bin/env node
/**
 * QA-Lauf gegen die eigene, laufende Website.
 *
 * Prueft in einem Durchgang:
 *   - erreichbar alle internen Links (Statuscode)
 *   - genau ein <h1> pro Seite
 *   - lueckenlose Ueberschriftenhierarchie (kein Sprung h2 -> h4)
 *   - doppelte id-Attribute
 *   - <img> ohne alt-Attribut
 *   - Titel und Meta-Description vorhanden, eindeutig und in Laengengrenzen
 *   - Canonical vorhanden und selbstbezueglich
 *   - noindex-Seiten sind nicht in der Sitemap
 *   - keine Verweise auf externe Hosts in Skript-, Stil- und Schriftquellen
 *   - keine {title}-Platzhalter, keine Demo-Begriffe
 *
 * Aufruf:
 *   npm run build && npm run start &
 *   npm run audit:links
 *   BASE=https://staging.example.de npm run audit:links
 */

const BASE = (process.env.BASE ?? 'http://localhost:3000').replace(/\/+$/, '')
const MAX_PAGES = Number.parseInt(process.env.MAX_PAGES ?? '200', 10)

const problems = []
const info = []
const seenTitles = new Map()
const seenDescriptions = new Map()

const DEMO_TERMS = [
  '{title}',
  'lorem ipsum',
  'Financial Servies',
  "WHAT WE'RE THINKING",
  'Adapting to the digital era',
  'Business Performance Manager',
  'becirovic.edvin',
  'Appenzeller',
]

function add(page, kind, message) {
  problems.push({ page, kind, message })
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'))
  return match ? (match[2] ?? match[3] ?? '') : null
}

function stripTags(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

async function fetchPage(url) {
  const response = await fetch(url, { redirect: 'manual', headers: { 'user-agent': 'kjh-qa/1.0' } })
  const contentType = response.headers.get('content-type') ?? ''
  const body = contentType.includes('text/html') || contentType.includes('xml')
    ? await response.text()
    : ''
  return { status: response.status, location: response.headers.get('location'), body, contentType }
}

/* ----------------------------------------------------------- Sitemap lesen */

async function readSitemap() {
  const { status, body } = await fetchPage(`${BASE}/sitemap.xml`)
  if (status !== 200) {
    add('/sitemap.xml', 'sitemap', `sitemap.xml antwortet mit ${status}.`)
    return []
  }
  return [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
}

/* -------------------------------------------------------------- Seitenpruefung */

function checkHtml(path, html) {
  /* Ueberschriften */
  const headings = [...html.matchAll(/<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((match) => ({
    level: Number.parseInt(match[1].slice(1), 10),
    text: stripTags(match[2]),
  }))

  const h1s = headings.filter((heading) => heading.level === 1)
  if (h1s.length === 0) add(path, 'h1', 'Keine H1 vorhanden.')
  if (h1s.length > 1) add(path, 'h1', `${h1s.length} H1-Elemente: ${h1s.map((h) => h.text).join(' | ')}`)

  let previous = 0
  for (const heading of headings) {
    if (previous !== 0 && heading.level > previous + 1) {
      add(
        path,
        'hierarchie',
        `Sprung von H${previous} auf H${heading.level} bei "${heading.text.slice(0, 60)}".`,
      )
    }
    previous = heading.level
  }

  /* Doppelte IDs */
  const ids = [...html.matchAll(/\sid\s*=\s*"([^"]+)"/g)].map((match) => match[1])
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index)
  for (const id of new Set(duplicates)) add(path, 'id', `Doppelte id="${id}".`)

  /* Bilder ohne alt */
  for (const tag of html.match(/<img\b[^>]*>/gi) ?? []) {
    if (attr(tag, 'alt') === null) add(path, 'alt', `<img> ohne alt-Attribut: ${tag.slice(0, 90)}`)
  }

  /* Titel */
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim()
  if (!title) add(path, 'title', 'Kein <title>.')
  else {
    if (title.length > 65) add(path, 'title', `Titel ${title.length} Zeichen (>65): "${title}"`)
    if (title.length < 15) add(path, 'title', `Titel sehr kurz (${title.length}): "${title}"`)
    const existing = seenTitles.get(title)
    if (existing) add(path, 'title', `Titel identisch mit ${existing}: "${title}"`)
    else seenTitles.set(title, path)
  }

  /* Description */
  const descriptionTag = (html.match(/<meta\b[^>]*name="description"[^>]*>/i) ?? [])[0]
  const description = descriptionTag ? attr(descriptionTag, 'content') : null
  if (!description) add(path, 'description', 'Keine Meta-Description.')
  else {
    if (description.length > 170)
      add(path, 'description', `Description ${description.length} Zeichen (>170).`)
    if (description.length < 70)
      add(path, 'description', `Description ${description.length} Zeichen (<70).`)
    const existing = seenDescriptions.get(description)
    if (existing) add(path, 'description', `Description identisch mit ${existing}.`)
    else seenDescriptions.set(description, path)
  }

  /* Canonical */
  const canonicalTag = (html.match(/<link\b[^>]*rel="canonical"[^>]*>/i) ?? [])[0]
  const canonical = canonicalTag ? attr(canonicalTag, 'href') : null
  if (!canonical) add(path, 'canonical', 'Kein rel=canonical.')
  else {
    const expectedPath = path === '/' ? '' : path
    if (!canonical.endsWith(expectedPath)) {
      add(path, 'canonical', `Canonical zeigt auf ${canonical} statt auf ${path}.`)
    }
  }

  /* Robots-Meta */
  const robotsTag = (html.match(/<meta\b[^>]*name="robots"[^>]*>/i) ?? [])[0]
  const robots = robotsTag ? (attr(robotsTag, 'content') ?? '') : ''

  /* Fremde Hosts in tatsaechlich geladenen Ressourcen.
     rel=canonical, alternate und Icons verweisen auf die Produktionsdomain und
     laden nichts — sie werden hier bewusst nicht als Fremdressource gewertet. */
  const NON_LOADING_REL = /rel="(canonical|alternate|manifest|me|prev|next)"/i
  const resources = [
    ...(html.match(/<script\b[^>]*\bsrc="[^"]+"[^>]*>/gi) ?? []),
    ...(html.match(/<link\b[^>]*>/gi) ?? []),
    ...(html.match(/<iframe\b[^>]*>/gi) ?? []),
  ]
  for (const tag of resources) {
    if (NON_LOADING_REL.test(tag)) continue
    const url = attr(tag, 'src') ?? attr(tag, 'href')
    if (!url) continue
    if (/^https?:\/\//i.test(url)) {
      const host = new URL(url).host
      if (!BASE.includes(host)) {
        add(path, 'extern', `Externe Ressource geladen: ${url}`)
      }
    }
  }
  if (/<iframe\b/i.test(html)) add(path, 'extern', 'Enthält ein <iframe>.')
  if (/googletagmanager|google-analytics|gtag\(|connect\.facebook|fbq\(/i.test(html)) {
    add(path, 'tracking', 'Tracking-Code im HTML gefunden.')
  }
  if (/fonts\.googleapis|fonts\.gstatic/i.test(html)) {
    add(path, 'fonts', 'Verweis auf Google Fonts gefunden.')
  }

  /* Demo-Reste */
  const text = stripTags(html)
  for (const term of DEMO_TERMS) {
    if (text.toLowerCase().includes(term.toLowerCase())) {
      add(path, 'demo', `Demo-/Altbegriff im Text: "${term}"`)
    }
  }

  /* Sprachauszeichnung */
  const lang = attr((html.match(/<html\b[^>]*>/i) ?? [''])[0], 'lang')
  if (!lang) add(path, 'lang', 'Kein lang-Attribut am <html>-Element.')

  /* Interne Links sammeln */
  const links = new Set()
  for (const tag of html.match(/<a\b[^>]*href="([^"]+)"/gi) ?? []) {
    const href = attr(tag, 'href')
    if (!href) continue
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue
    if (/^https?:\/\//i.test(href)) {
      if (BASE.includes(new URL(href).host)) links.add(new URL(href).pathname)
      continue
    }
    links.add(href.split('#')[0].split('?')[0])
  }

  return { links: [...links].filter(Boolean), robots, title }
}

/* --------------------------------------------------------------- Hauptlauf */

async function main() {
  console.log(`QA-Lauf gegen ${BASE}\n`)

  const sitemapUrls = await readSitemap()
  const sitemapPaths = new Set(
    sitemapUrls.map((url) => {
      try {
        return new URL(url).pathname
      } catch {
        return url
      }
    }),
  )
  info.push(`sitemap.xml: ${sitemapPaths.size} URLs`)

  const queue = ['/']
  const visited = new Set()
  const noindexPages = []

  while (queue.length > 0 && visited.size < MAX_PAGES) {
    const path = queue.shift()
    if (visited.has(path)) continue
    visited.add(path)

    let result
    try {
      result = await fetchPage(`${BASE}${path}`)
    } catch (error) {
      add(path, 'netzwerk', `Anfrage fehlgeschlagen: ${error.message}`)
      continue
    }

    if (result.status >= 300 && result.status < 400) {
      info.push(`${path} → ${result.status} → ${result.location}`)
      continue
    }
    if (result.status === 410) {
      info.push(`${path} → 410 (gewollt entfernt)`)
      continue
    }
    if (result.status !== 200) {
      add(path, 'status', `Statuscode ${result.status}.`)
      continue
    }
    if (!result.contentType.includes('text/html')) continue

    const { links, robots } = checkHtml(path, result.body)

    if (/noindex/i.test(robots)) {
      noindexPages.push(path)
      if (sitemapPaths.has(path)) {
        add(path, 'sitemap', 'Seite ist noindex, steht aber in der Sitemap.')
      }
    } else if (!sitemapPaths.has(path) && !path.startsWith('/api')) {
      add(path, 'sitemap', 'Indexierbare Seite fehlt in der Sitemap.')
    }

    for (const link of links) {
      if (!visited.has(link) && !queue.includes(link)) queue.push(link)
    }
  }

  /* Sitemap-Eintraege, die nicht erreicht wurden */
  for (const path of sitemapPaths) {
    if (!visited.has(path)) {
      add(path, 'orphan', 'In der Sitemap, aber über keinen internen Link erreichbar (Orphan).')
    }
  }

  info.push(`Geprüfte Seiten: ${visited.size}`)
  if (noindexPages.length > 0) info.push(`noindex: ${noindexPages.join(', ')}`)

  /* ---------------------------------------------------------------- Ausgabe */

  console.log('Hinweise')
  for (const line of info) console.log(`  · ${line}`)

  if (problems.length === 0) {
    console.log('\nKeine Probleme gefunden.\n')
    process.exit(0)
  }

  const grouped = new Map()
  for (const problem of problems) {
    if (!grouped.has(problem.kind)) grouped.set(problem.kind, [])
    grouped.get(problem.kind).push(problem)
  }

  console.log(`\n${problems.length} Befunde:\n`)
  for (const [kind, entries] of [...grouped].sort((a, b) => b[1].length - a[1].length)) {
    console.log(`  ${kind} (${entries.length})`)
    for (const entry of entries) console.log(`    ${entry.page}: ${entry.message}`)
    console.log()
  }

  process.exit(1)
}

main().catch((error) => {
  console.error('Abbruch:', error)
  process.exit(2)
})
