import { NextResponse } from 'next/server'
import { validateAnfrage, type ApiResponse } from '@/lib/form-schema'
import { deliver } from '@/lib/mail'
import { checkRateLimit, clientKey } from '@/lib/rate-limit'

/** Kein Caching, keine statische Auswertung. */
export const dynamic = 'force-dynamic'

/** Mindestzeit zwischen Formularaufbau und Absenden. */
const MIN_FILL_MS = 2500

export async function POST(request: Request): Promise<NextResponse<ApiResponse>> {
  // 1. Herkunft prüfen: Anfragen von fremden Seiten werden abgewiesen.
  const origin = request.headers.get('origin')
  if (origin) {
    const host = request.headers.get('host')
    try {
      if (host && new URL(origin).host !== host) {
        return NextResponse.json({ ok: false, kind: 'error' }, { status: 403 })
      }
    } catch {
      return NextResponse.json({ ok: false, kind: 'error' }, { status: 403 })
    }
  }

  // 2. Häufigkeit begrenzen.
  const rate = checkRateLimit(clientKey(request.headers))
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, kind: 'rate-limit' },
      { status: 429, headers: { 'retry-after': String(rate.retryAfterSeconds) } },
    )
  }

  // 3. Nutzlast begrenzen und lesen.
  let payload: unknown
  try {
    const raw = await request.text()
    if (raw.length > 20_000) {
      return NextResponse.json({ ok: false, kind: 'error' }, { status: 413 })
    }
    payload = JSON.parse(raw)
  } catch {
    return NextResponse.json({ ok: false, kind: 'error' }, { status: 400 })
  }

  // 4. Prüfen. Diese Prüfung ist die verbindliche.
  const result = validateAnfrage(payload)

  if (!result.ok) {
    // Treffer im unsichtbaren Feld: Antwort bewusst „ok“, damit ein Skript
    // keinen Hinweis erhält, woran es gescheitert ist.
    if (result.honeypot) return NextResponse.json({ ok: true }, { status: 200 })
    return NextResponse.json(
      { ok: false, kind: 'validation', fieldErrors: result.fieldErrors },
      { status: 422 },
    )
  }

  const data = result.data

  // 5. Automatisierte Einsendungen: unsichtbares Feld und Ausfüllzeit.
  if (data.fax.length > 0) {
    return NextResponse.json({ ok: true }, { status: 200 })
  }
  if (data.gestartet > 0 && Date.now() - data.gestartet < MIN_FILL_MS) {
    return NextResponse.json({ ok: true }, { status: 200 })
  }

  // 6. Zustellen.
  try {
    await deliver(data)
  } catch (error) {
    console.error('[Anfrage] Zustellung fehlgeschlagen:', error)
    return NextResponse.json({ ok: false, kind: 'error' }, { status: 502 })
  }

  return NextResponse.json({ ok: true }, { status: 200 })
}

export async function GET(): Promise<NextResponse> {
  return NextResponse.json({ ok: false, kind: 'error' }, { status: 405 })
}
