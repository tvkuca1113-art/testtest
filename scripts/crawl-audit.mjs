#!/usr/bin/env node
/**
 * Audit der bestehenden Website.
 *
 * HINTERGRUND
 * Die Entwicklungsumgebung, in der diese Website gebaut wurde, hat keinen
 * ausgehenden Netzzugang zu steuerberaterin-hodzic.de (Richtlinie des
 * Egress-Proxys, HTTP 403 bereits beim CONNECT). Der in Phase 1 geforderte
 * vollstaendige Crawl konnte dort deshalb nicht ausgefuehrt werden. Dieses
 * Skript fuehrt ihn aus, sobald es in einer Umgebung mit Netzzugang laeuft —
 * etwa lokal beim Auftraggeber oder bei der Agentur.
 *
 * WAS ES TUT
 *  - liest robots.txt und alle Sitemaps
 *  - crawlt die Website vollstaendig innerhalb der eigenen Domain
 *  - erstellt ein URL-Inventar (Status, Titel, Canonical, Indexierbarkeit)
 *  - markiert Demo-Inhalte anhand einer Begriffsliste
 *  - findet defekte Links, doppelte Titel und Descriptions, fehlende
 *    Alt-Texte, mehrfache H1, doppelte IDs, Platzhalter
 *  - erkennt externe Schriften, Tracking-Skripte, iframes und Einbettungen
 *  - schreibt drei Dateien nach ./audit-output/
 *
 * AUFRUF
 *   node scripts/crawl-audit.mjs
 *   TARGET=https://steuerberaterin-hodzic.de MAX=500 node scripts/crawl-audit.mjs
 *
 * Das Skript schreibt nur lesend; es veraendert die Zielseite nicht.
 */

import { mkdirSync, writeFileSync } from 'node:fs'

const TARGET = (process.env.TARGET ?? 'https://steuerberaterin-hodzic.de').replace(/\/+$/, '')
const MAX = Number.parseInt(process.env.MAX ?? '400', 10)
const DELAY_MS = Number.parseInt(process.env.DELAY_MS ?? '250', 10)
const OUT = 'audit-output'

const TARGET_HOST = new URL(TARGET).host

/** Begriffe, die auf Reste der kommerziellen Demo-Vorlage hindeuten. */
const DEMO_TERMS = [
  '{title}',
  'lorem ipsum',
  'Financial Servies',
  "what we're thinking",
  'what we are thinking',
  'adapting to the digital era',
  'business performance manager',
  'it support',
  'analyst',
  'careers',
  'new york',
  'warsaw',
  'bain',
  'financial planning',
  'estate planning',
  'investment planning',
  'retirement planning',
  'education planning',
  'portfolio management',
  'asset allocation',
  'risk management',
  'wealth preservation',
  'problem solvers',
  'creative thinkers',
  'business builders',
  'becirovic.edvin',
  'appenzeller',
  '200+',
  '7+',
  '10+',
]

/** Zaehler, die belegt werden muessen, bevor sie wieder erscheinen. */
const CLAIM_PATTERNS = [
  /\b\d{2,4}\s*\+?\s*(mandanten|clients|kunden)/i,
  /\b\d+\s*\+?\s*(experten|experts|mitarbeiter)/i,
  /\b\d+\s*\+?\s*jahre/i,
  /\b[0-5][.,]\d\s*\/\s*5/,
]

const pages = new Map()
const problems = []
const externalLinks = new Set()

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function add(url, kind, message) {
  problems.push({ url, kind, message })
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'))
  return match ? (match[2] ?? match[3] ?? '') : null
}

function text(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalize(href, base) {
  try {
    const url = new URL(href, base)
    url.hash = ''
    if (url.host !== TARGET_HOST) return null
    // Typische WordPress-Parameter ohne eigenen Inhalt entfernen.
    for (const key of ['replytocom', 'utm_source', 'utm_medium', 'utm_campaign']) {
      url.searchParams.delete(key)
    }
    return url.toString()
  } catch {
    return null
  }
}

async function get(url) {
  const response = await fetch(url, {
    redirect: 'manual',
    headers: { 'user-agent': 'kjh-audit/1.0 (+Website-Relaunch)' },
  })
  const type = response.headers.get('content-type') ?? ''
  const body = /text\/html|xml|text\/plain/.test(type) ? await response.text() : ''
  return {
    status: response.status,
    location: response.headers.get('location'),
    type,
    body,
    robots: response.headers.get('x-robots-tag') ?? '',
  }
}

/* ------------------------------------------------------------ robots.txt */

async function readRobots() {
  try {
    const { status, body } = await get(`${TARGET}/robots.txt`)
    if (status !== 200) {
      add('/robots.txt', 'robots', `robots.txt antwortet mit ${status}.`)
      return []
    }
    const sitemaps = [...body.matchAll(/^sitemap:\s*(\S+)/gim)].map((match) => match[1])
    if (sitemaps.length === 0) add('/robots.txt', 'robots', 'Keine Sitemap in robots.txt genannt.')
    return sitemaps
  } catch (error) {
    add('/robots.txt', 'robots', `nicht erreichbar: ${error.message}`)
    return []
  }
}

async function readSitemaps(urls) {
  const found = new Set()
  const queue = [...urls, `${TARGET}/sitemap.xml`, `${TARGET}/sitemap_index.xml`]
  const seen = new Set()

  while (queue.length > 0) {
    const url = queue.shift()
    if (seen.has(url)) continue
    seen.add(url)
    try {
      const { status, body } = await get(url)
      if (status !== 200) continue
      const isIndex = /<sitemapindex/i.test(body)
      for (const match of body.matchAll(/<loc>([^<]+)<\/loc>/g)) {
        if (isIndex) queue.push(match[1])
        else found.add(match[1])
      }
    } catch {
      /* ignoriert */
    }
  }
  return found
}

/* ------------------------------------------------------------- Seitencheck */

function inspect(url, html, headerRobots) {
  const body = text(html)
  const lower = body.toLowerCase()

  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1]?.trim() ?? ''
  const descriptionTag = (html.match(/<meta\b[^>]*name="description"[^>]*>/i) ?? [])[0]
  const description = descriptionTag ? (attr(descriptionTag, 'content') ?? '') : ''
  const canonicalTag = (html.match(/<link\b[^>]*rel="canonical"[^>]*>/i) ?? [])[0]
  const canonical = canonicalTag ? (attr(canonicalTag, 'href') ?? '') : ''
  const robotsTag = (html.match(/<meta\b[^>]*name="robots"[^>]*>/i) ?? [])[0]
  const robots = `${robotsTag ? (attr(robotsTag, 'content') ?? '') : ''} ${headerRobots}`.trim()

  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((match) => text(match[1]))
  if (h1s.length === 0) add(url, 'h1', 'Keine H1.')
  if (h1s.length > 1) add(url, 'h1', `${h1s.length} H1-Elemente.`)

  if (!title) add(url, 'title', 'Kein Titel.')
  if (!description) add(url, 'description', 'Keine Meta-Description.')
  if (!canonical) add(url, 'canonical', 'Kein Canonical.')
  else if (normalize(canonical, url) !== normalize(url, url)) {
    add(url, 'canonical', `Canonical zeigt auf ${canonical}.`)
  }

  const ids = [...html.matchAll(/\sid\s*=\s*"([^"]+)"/g)].map((match) => match[1])
  for (const id of new Set(ids.filter((value, index) => ids.indexOf(value) !== index))) {
    add(url, 'id', `Doppelte id="${id}".`)
  }

  for (const tag of html.match(/<img\b[^>]*>/gi) ?? []) {
    if (attr(tag, 'alt') === null) add(url, 'alt', `Bild ohne alt: ${attr(tag, 'src') ?? '?'}`)
  }

  for (const term of DEMO_TERMS) {
    if (lower.includes(term.toLowerCase())) add(url, 'demo', `Demo-Begriff: "${term}"`)
  }
  for (const pattern of CLAIM_PATTERNS) {
    const match = body.match(pattern)
    if (match) add(url, 'claim', `Unbelegter Zaehler: "${match[0].trim()}"`)
  }

  if (/fonts\.googleapis|fonts\.gstatic/i.test(html)) add(url, 'fonts', 'Externe Google-Schriften.')
  if (/googletagmanager|google-analytics|gtag\(/i.test(html)) add(url, 'tracking', 'Google-Tracking.')
  if (/connect\.facebook|fbq\(|facebook\.net/i.test(html)) add(url, 'tracking', 'Meta-Pixel.')
  for (const tag of html.match(/<iframe\b[^>]*>/gi) ?? []) {
    add(url, 'embed', `iframe: ${attr(tag, 'src') ?? '?'}`)
  }
  const headerCount = (html.match(/<header\b/gi) ?? []).length
  const footerCount = (html.match(/<footer\b/gi) ?? []).length
  const navCount = (html.match(/<nav\b/gi) ?? []).length
  if (headerCount > 1) add(url, 'duplikat', `${headerCount} <header>-Elemente.`)
  if (footerCount > 1) add(url, 'duplikat', `${footerCount} <footer>-Elemente.`)
  if (navCount > 3) add(url, 'duplikat', `${navCount} <nav>-Elemente — Verdacht auf Duplikate.`)

  const links = new Set()
  for (const tag of html.match(/<a\b[^>]*href="[^"]*"[^>]*>/gi) ?? []) {
    const href = attr(tag, 'href')
    if (!href || href.startsWith('#') || /^(mailto|tel|javascript):/i.test(href)) continue
    const internal = normalize(href, url)
    if (internal) links.add(internal)
    else if (/^https?:/i.test(href)) externalLinks.add(href)
  }

  return { title, description, canonical, robots, h1: h1s[0] ?? '', links: [...links] }
}

/* --------------------------------------------------------------- Hauptlauf */

async function main() {
  console.log(`Audit von ${TARGET}\n`)

  const sitemapRefs = await readRobots()
  const sitemapUrls = await readSitemaps(sitemapRefs)
  console.log(`Sitemap-URLs: ${sitemapUrls.size}`)

  const queue = [`${TARGET}/`, ...sitemapUrls]
  const seen = new Set()

  while (queue.length > 0 && pages.size < MAX) {
    const url = queue.shift()
    const key = normalize(url, TARGET)
    if (!key || seen.has(key)) continue
    seen.add(key)

    let result
    try {
      result = await get(key)
    } catch (error) {
      add(key, 'netzwerk', error.message)
      continue
    }
    await sleep(DELAY_MS)

    if (result.status >= 300 && result.status < 400) {
      pages.set(key, { status: result.status, redirectTo: result.location ?? '' })
      if (result.location) {
        const next = normalize(result.location, key)
        if (next && !seen.has(next)) queue.push(next)
      }
      continue
    }

    if (result.status !== 200) {
      pages.set(key, { status: result.status })
      add(key, 'status', `Statuscode ${result.status}.`)
      continue
    }

    if (!result.type.includes('text/html')) {
      pages.set(key, { status: 200, type: result.type })
      continue
    }

    const info = inspect(key, result.body, result.robots)
    pages.set(key, { status: 200, ...info, links: info.links.length })

    for (const link of info.links) {
      if (!seen.has(link)) queue.push(link)
    }

    if (pages.size % 10 === 0) console.log(`  ... ${pages.size} Seiten`)
  }

  /* Doppelte Titel und Descriptions */
  const byTitle = new Map()
  const byDescription = new Map()
  for (const [url, page] of pages) {
    if (page.title) {
      if (!byTitle.has(page.title)) byTitle.set(page.title, [])
      byTitle.get(page.title).push(url)
    }
    if (page.description) {
      if (!byDescription.has(page.description)) byDescription.set(page.description, [])
      byDescription.get(page.description).push(url)
    }
  }
  for (const [title, urls] of byTitle) {
    if (urls.length > 1) add(urls[0], 'duplikat-titel', `Titel "${title}" auf ${urls.length} Seiten.`)
  }
  for (const [, urls] of byDescription) {
    if (urls.length > 1) {
      add(urls[0], 'duplikat-description', `Gleiche Description auf ${urls.length} Seiten.`)
    }
  }

  /* Orphans */
  const linkedTo = new Set()
  for (const [, page] of pages) {
    if (Array.isArray(page.linkList)) for (const link of page.linkList) linkedTo.add(link)
  }
  for (const url of sitemapUrls) {
    const key = normalize(url, TARGET)
    if (key && !pages.has(key)) add(key, 'sitemap', 'In der Sitemap, aber nicht erreicht.')
  }

  /* --------------------------------------------------------------- Ausgabe */

  mkdirSync(OUT, { recursive: true })

  const inventory = [...pages.entries()].map(([url, page]) => ({ url, ...page }))
  writeFileSync(`${OUT}/inventory.json`, JSON.stringify(inventory, null, 2))
  writeFileSync(`${OUT}/problems.json`, JSON.stringify(problems, null, 2))

  const csvRows = [
    ['url', 'status', 'title', 'canonical', 'robots', 'h1', 'redirectTo'].join(';'),
    ...inventory.map((entry) =>
      [
        entry.url,
        entry.status ?? '',
        (entry.title ?? '').replaceAll(';', ','),
        entry.canonical ?? '',
        entry.robots ?? '',
        (entry.h1 ?? '').replaceAll(';', ','),
        entry.redirectTo ?? '',
      ].join(';'),
    ),
  ]
  writeFileSync(`${OUT}/inventory.csv`, csvRows.join('\n'))

  const grouped = new Map()
  for (const problem of problems) {
    if (!grouped.has(problem.kind)) grouped.set(problem.kind, [])
    grouped.get(problem.kind).push(problem)
  }

  const lines = [
    '# Audit der bestehenden Website',
    '',
    `Ziel: ${TARGET}`,
    `Erfasste URLs: ${pages.size}`,
    `Sitemap-URLs: ${sitemapUrls.size}`,
    `Externe Links: ${externalLinks.size}`,
    `Befunde: ${problems.length}`,
    '',
    '## Befunde nach Art',
    '',
  ]
  for (const [kind, entries] of [...grouped].sort((a, b) => b[1].length - a[1].length)) {
    lines.push(`### ${kind} (${entries.length})`, '')
    for (const entry of entries.slice(0, 60)) lines.push(`- \`${entry.url}\` — ${entry.message}`)
    if (entries.length > 60) lines.push(`- … und ${entries.length - 60} weitere`)
    lines.push('')
  }
  lines.push('## Externe Links', '')
  for (const link of [...externalLinks].sort()) lines.push(`- ${link}`)

  writeFileSync(`${OUT}/audit.md`, lines.join('\n'))

  console.log(`\nFertig. ${pages.size} URLs, ${problems.length} Befunde.`)
  console.log(`  ${OUT}/audit.md         — Bericht zum Lesen`)
  console.log(`  ${OUT}/inventory.csv   — URL-Inventar fuer die Redirect-Planung`)
  console.log(`  ${OUT}/inventory.json  — Rohdaten`)
  console.log(`  ${OUT}/problems.json   — Rohdaten der Befunde`)
  console.log('\nNaechster Schritt: Inventar mit docs/07-redirect-map.md abgleichen.')
}

main().catch((error) => {
  console.error('Abbruch:', error)
  process.exit(1)
})
