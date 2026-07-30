import type { Anfrage } from './form-schema'
import { anliegen } from '@/content/kontakt'
import { practice } from '@/content/site'

/**
 * Zustellung der Formularanfragen.
 *
 * Drei Wege, über `MAIL_TRANSPORT` gesteuert:
 *   log     — strukturierte Ausgabe im Server-Log (Standard, nur Entwicklung)
 *   webhook — POST an eine eigene Adresse
 *   smtp    — Versand per SMTP; `nodemailer` wird dynamisch geladen und ist
 *             eine optionale Abhängigkeit (npm i nodemailer)
 *
 * Es ist absichtlich kein externer E-Mail-Dienst voreingestellt: Jede solche
 * Einbindung wäre eine Auftragsverarbeitung, die in der Datenschutzerklärung
 * und in einem Vertrag nach Art. 28 DSGVO abgebildet werden muss.
 */

export type DeliveryResult = { delivered: boolean; transport: string }

function labelFor(value: string): string {
  return anliegen.find((item) => item.value === value)?.label ?? value
}

/** Verhindert Header-Injection über Formularwerte. */
function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim().slice(0, 200)
}

export function formatAnfrage(data: Anfrage): { subject: string; text: string } {
  const subject = sanitizeHeaderValue(
    `Website-Anfrage: ${labelFor(data.anliegen)} — ${data.name}`,
  )

  const lines = [
    'Neue Anfrage über das Kontaktformular der Website.',
    '',
    `Art des Anliegens: ${labelFor(data.anliegen)}`,
    `Name:              ${data.name}`,
    `E-Mail:            ${data.email}`,
    data.telefon ? `Telefon:           ${data.telefon}` : null,
    data.unternehmen ? `Unternehmen:       ${data.unternehmen}` : null,
    data.sprache ? `Sprache:           ${data.sprache}` : null,
    data.weg ? `Kontaktweg:        ${data.weg}` : null,
    '',
    'Beschreibung:',
    data.nachricht,
    '',
    '---',
    'Hinweis: Diese Anfrage enthält keine Dateianhänge. Das Formular nimmt',
    'bewusst keine Unterlagen an. Für die weitere Abstimmung ist der',
    'geschützte Übermittlungsweg zu nennen.',
  ].filter((line): line is string => line !== null)

  return { subject, text: lines.join('\n') }
}

export async function deliver(data: Anfrage): Promise<DeliveryResult> {
  const transport = (process.env.MAIL_TRANSPORT ?? 'log').toLowerCase()
  const { subject, text } = formatAnfrage(data)
  const to = process.env.MAIL_TO ?? practice.email.general
  // Absender muss zur eigenen Domain gehören, sonst scheitern SPF/DMARC.
  const from = process.env.MAIL_FROM ?? `website@${practice.email.general.split('@')[1]}`

  if (transport === 'webhook') {
    const url = process.env.MAIL_WEBHOOK_URL
    if (!url) throw new Error('MAIL_WEBHOOK_URL ist nicht gesetzt.')
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ to, subject, text, data }),
    })
    if (!response.ok) throw new Error(`Webhook antwortete mit ${response.status}`)
    return { delivered: true, transport }
  }

  if (transport === 'smtp') {
    const host = process.env.SMTP_HOST
    if (!host) throw new Error('SMTP_HOST ist nicht gesetzt.')

    // nodemailer ist eine optionale Abhängigkeit und darf zur Bauzeit fehlen.
    // Die Magic Comments verhindern, dass der Bundler den Import auflöst;
    // geladen wird erst zur Laufzeit und nur bei MAIL_TRANSPORT=smtp.
    const specifier = ['node', 'mailer'].join('')
    const mod: unknown = await import(
      /* webpackIgnore: true */ /* turbopackIgnore: true */ specifier
    ).catch(() => null)
    if (!mod || typeof mod !== 'object' || !('createTransport' in mod)) {
      throw new Error('nodemailer ist nicht installiert. Bitte "npm i nodemailer" ausführen.')
    }

    const createTransport = (mod as { createTransport: (options: unknown) => unknown })
      .createTransport
    const mailer = createTransport({
      host,
      port: Number.parseInt(process.env.SMTP_PORT ?? '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
    }) as { sendMail: (options: unknown) => Promise<unknown> }

    await mailer.sendMail({
      to,
      from,
      subject,
      text,
      replyTo: sanitizeHeaderValue(data.email),
    })
    return { delivered: true, transport }
  }

  // Standard: Log. Keine Übermittlung an Dritte.
  console.info('[Anfrage]', JSON.stringify({ to, subject, text }, null, 2))
  return { delivered: true, transport: 'log' }
}
