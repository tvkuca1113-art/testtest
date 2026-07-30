import { createHash } from 'node:crypto'

/**
 * Einfache Begrenzung der Anfragen pro Absender.
 *
 * Absichtlich ohne externen Dienst: Es soll keine weitere Datenverarbeitung
 * durch Dritte entstehen. Der Zähler liegt im Arbeitsspeicher der Instanz.
 *
 * Datenschutz: Die IP-Adresse wird nicht gespeichert. Gespeichert wird nur ein
 * gekürzter Hash aus IP-Adresse und einem Prozess-Zufallswert. Dadurch ist kein
 * Rückschluss auf die Adresse möglich, und der Wert verliert seine Bedeutung,
 * sobald der Prozess endet.
 *
 * Hinweis für den Betrieb: Bei mehreren Instanzen zählt jede für sich. Für die
 * erwartete Menge an Anfragen ist das ausreichend; ein gemeinsamer Speicher
 * wäre eine zusätzliche Datenverarbeitung ohne nennenswerten Gewinn.
 */

const buckets = new Map<string, { count: number; resetAt: number }>()
const salt = createHash('sha256')
  .update(String(process.pid))
  .update(String(Date.now()))
  .digest('hex')

function limit(): { max: number; windowMs: number } {
  const max = Number.parseInt(process.env.RATE_LIMIT_MAX ?? '5', 10)
  const windowMs = Number.parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '600000', 10)
  return {
    max: Number.isFinite(max) && max > 0 ? max : 5,
    windowMs: Number.isFinite(windowMs) && windowMs > 0 ? windowMs : 600_000,
  }
}

export function clientKey(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for') ?? ''
  const real = headers.get('x-real-ip') ?? ''
  const source = (forwarded.split(',')[0] ?? '').trim() || real.trim() || 'unbekannt'
  return createHash('sha256').update(salt).update(source).digest('hex').slice(0, 24)
}

export function checkRateLimit(key: string): { allowed: boolean; retryAfterSeconds: number } {
  const { max, windowMs } = limit()
  const now = Date.now()

  // Abgelaufene Einträge entfernen, damit die Map nicht wächst.
  for (const [existingKey, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(existingKey)
  }

  const bucket = buckets.get(key)
  if (!bucket) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { allowed: true, retryAfterSeconds: 0 }
  }

  if (bucket.count >= max) {
    return { allowed: false, retryAfterSeconds: Math.ceil((bucket.resetAt - now) / 1000) }
  }

  bucket.count += 1
  return { allowed: true, retryAfterSeconds: 0 }
}
