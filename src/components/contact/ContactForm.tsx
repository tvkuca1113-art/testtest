'use client'

import Link from 'next/link'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { kontaktPage, kontaktWege, publishedAnliegen, publishedSprachen } from '@/content/kontakt'
import { fieldOrder, validateAnfrage, type ApiResponse, type FieldName } from '@/lib/form-schema'
import { useQueryParam } from '@/lib/use-query-param'
import styles from './ContactForm.module.css'

type Errors = Partial<Record<FieldName, string>>

type Labels = {
  anliegen: string
  name: string
  email: string
  telefon: string
  unternehmen: string
  weg: string
  nachricht: string
  optional: string
  submit: string
  submitting: string
  sprache?: string
}

type Props = {
  /** Beschriftungen; für die BHS-Seite in der Seitensprache. */
  labels?: Partial<Labels>
  /** Text der Einverständniserklärung. */
  privacyLabel?: string
  /** Vertraulichkeitshinweis unter dem Formular. */
  confidentiality?: string
  /** Überschrift der Auswahl. */
  heading?: string
  intro?: string
  /** Sprachkennzeichnung des Formulars. */
  lang?: 'de' | 'bs'
}

export function ContactForm({
  labels: labelOverrides,
  privacyLabel,
  confidentiality,
  heading,
  intro,
  lang = 'de',
}: Props) {
  const options = useMemo(() => publishedAnliegen(), [])
  const languages = useMemo(() => publishedSprachen(), [])

  const labels: Labels = {
    anliegen: kontaktPage.labels.anliegen,
    name: kontaktPage.labels.name,
    email: kontaktPage.labels.email,
    telefon: kontaktPage.labels.telefon,
    unternehmen: kontaktPage.labels.unternehmen,
    weg: kontaktPage.labels.weg,
    nachricht: kontaktPage.labels.nachricht,
    sprache: kontaktPage.labels.sprache,
    optional: kontaktPage.optional,
    submit: kontaktPage.submit,
    submitting: kontaktPage.submitting,
    ...labelOverrides,
  }

  const uid = useId()
  const id = (name: string) => `${uid}-${name}`

  /* Vorauswahl über die Adresse, z. B. /kontakt?anliegen=rueckruf.
     Die Auswahl des Nutzers hat Vorrang; solange nichts gewählt wurde, gilt
     der Wert aus der Adresszeile. Abgeleitet statt über einen Effekt
     synchronisiert. */
  const requested = useQueryParam('anliegen')
  const [chosen, setChosen] = useState<string | null>(null)
  const anliegen =
    chosen ?? (options.some((option) => option.value === requested) ? requested : '')
  const setAnliegen = setChosen

  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed' | 'rate-limited'>(
    'idle',
  )

  /* Zeitpunkt des Formularaufbaus für die Ausfüllzeit-Prüfung. Ein Ref, weil
     der Wert nichts neu rendern muss. */
  const startedAtRef = useRef(0)

  const formRef = useRef<HTMLFormElement>(null)
  const summaryRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)

  /* Der Zeitstempel wird nach dem ersten Rendern gesetzt, damit Server- und
     Clientausgabe identisch bleiben. Ein Ref löst kein erneutes Rendern aus. */
  useEffect(() => {
    startedAtRef.current = Date.now()
  }, [])

  /* Fehlerübersicht und Erfolgsmeldung erhalten den Fokus, damit die
     Rückmeldung auch mit Screenreader und Tastatur bemerkt wird. */
  useEffect(() => {
    if (Object.keys(errors).length > 0) summaryRef.current?.focus()
  }, [errors])

  useEffect(() => {
    if (status === 'sent') successRef.current?.focus()
  }, [status])

  const selectedHint = options.find((option) => option.value === anliegen)?.hint

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const formData = new FormData(form)

    const payload = {
      anliegen: String(formData.get('anliegen') ?? ''),
      name: String(formData.get('name') ?? ''),
      email: String(formData.get('email') ?? ''),
      telefon: String(formData.get('telefon') ?? ''),
      unternehmen: String(formData.get('unternehmen') ?? ''),
      sprache: String(formData.get('sprache') ?? ''),
      weg: String(formData.get('weg') ?? ''),
      nachricht: String(formData.get('nachricht') ?? ''),
      datenschutz: formData.get('datenschutz') === 'on',
      fax: String(formData.get('fax') ?? ''),
      gestartet: startedAtRef.current,
    }

    // Clientseitige Prüfung für schnelle Rückmeldung. Dieselbe Funktion läuft
    // auf dem Server; dort ist sie verbindlich.
    const parsed = validateAnfrage(payload)
    if (!parsed.ok) {
      setErrors(parsed.fieldErrors)
      setStatus('idle')
      return
    }

    setErrors({})
    setStatus('sending')

    try {
      const response = await fetch('/api/anfrage', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = (await response.json()) as ApiResponse

      if (result.ok) {
        setStatus('sent')
        form.reset()
        setChosen('')
        return
      }

      if (result.kind === 'validation') {
        setErrors(result.fieldErrors)
        setStatus('idle')
        return
      }

      setStatus(result.kind === 'rate-limit' ? 'rate-limited' : 'failed')
    } catch {
      setStatus('failed')
    }
  }

  if (status === 'sent') {
    return (
      <div
        className={styles.success}
        ref={successRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
      >
        <h2 className={styles.successTitle}>{kontaktPage.success.heading}</h2>
        <p className={styles.successBody}>{kontaktPage.success.body}</p>
        <Button variant="secondary" onClick={() => setStatus('idle')}>
          Weitere Anfrage senden
        </Button>
      </div>
    )
  }

  const errorEntries = fieldOrder
    .filter((field) => errors[field])
    .map((field) => ({ field, message: errors[field] as string }))

  return (
    <form ref={formRef} className={styles.form} onSubmit={onSubmit} noValidate lang={lang}>
      {errorEntries.length > 0 ? (
        <div
          className={styles.summary}
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby={id('summary-titel')}
        >
          <p id={id('summary-titel')} className={styles.summaryTitle}>
            {kontaktPage.errors.heading}
          </p>
          <p style={{ margin: '0 0 0.5rem', fontSize: 'var(--step-small)' }}>
            {kontaktPage.errors.intro}
          </p>
          <ul className={styles.summaryList}>
            {errorEntries.map((entry) => (
              <li key={entry.field}>
                <a href={`#${id(entry.field)}`} className={styles.summaryLink}>
                  {entry.message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {status === 'failed' ? (
        <div className={styles.summary} role="alert">
          <p className={styles.summaryTitle}>{kontaktPage.errors.heading}</p>
          <p style={{ margin: 0 }}>{kontaktPage.errors.generic}</p>
        </div>
      ) : null}

      {status === 'rate-limited' ? (
        <div className={styles.summary} role="alert">
          <p className={styles.summaryTitle}>{kontaktPage.errors.heading}</p>
          <p style={{ margin: 0 }}>{kontaktPage.errors.rateLimited}</p>
        </div>
      ) : null}

      {/* 1. Art des Anliegens */}
      <fieldset className={styles.fieldset} aria-describedby={id('anliegen-fehler')}>
        <legend className={styles.legend}>{heading ?? kontaktPage.formHeading}</legend>
        <p className={styles.legendHint}>{intro ?? kontaktPage.formIntro}</p>

        <div className={styles.options} id={id('anliegen')}>
          {options.map((option) => (
            <label key={option.value} className={styles.option}>
              <input
                type="radio"
                name="anliegen"
                value={option.value}
                checked={anliegen === option.value}
                onChange={() => setAnliegen(option.value)}
              />
              {option.label}
            </label>
          ))}
        </div>

        {errors.anliegen ? (
          <p className={styles.error} id={id('anliegen-fehler')}>
            {errors.anliegen}
          </p>
        ) : null}

        {selectedHint ? <p className={styles.hint}>{selectedHint}</p> : null}
      </fieldset>

      {/* 2. Kontaktangaben */}
      <div className={`${styles.grid} ${styles.gridTwo}`}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={id('name')}>
            {labels.name}
          </label>
          <input
            className={styles.input}
            id={id('name')}
            name="name"
            type="text"
            autoComplete="name"
            required
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={errors.name ? id('name-fehler') : undefined}
          />
          {errors.name ? (
            <p className={styles.error} id={id('name-fehler')}>
              {errors.name}
            </p>
          ) : null}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={id('email')}>
            {labels.email}
          </label>
          <input
            className={styles.input}
            id={id('email')}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={errors.email ? id('email-fehler') : id('email-hinweis')}
          />
          {errors.email ? (
            <p className={styles.error} id={id('email-fehler')}>
              {errors.email}
            </p>
          ) : (
            <p className={styles.fieldHint} id={id('email-hinweis')}>
              {kontaktPage.hints.email}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={id('telefon')}>
            {labels.telefon}
            <span className={styles.optional}>({labels.optional})</span>
          </label>
          <input
            className={styles.input}
            id={id('telefon')}
            name="telefon"
            type="tel"
            autoComplete="tel"
            aria-describedby={id('telefon-hinweis')}
          />
          <p className={styles.fieldHint} id={id('telefon-hinweis')}>
            {kontaktPage.hints.telefon}
          </p>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={id('unternehmen')}>
            {labels.unternehmen}
            <span className={styles.optional}>({labels.optional})</span>
          </label>
          <input
            className={styles.input}
            id={id('unternehmen')}
            name="unternehmen"
            type="text"
            autoComplete="organization"
          />
        </div>

        {languages.length > 1 ? (
          <div className={styles.field}>
            <label className={styles.label} htmlFor={id('sprache')}>
              {labels.sprache}
            </label>
            <select className={styles.select} id={id('sprache')} name="sprache" defaultValue="">
              <option value="">Keine Angabe</option>
              {languages.map((language) => (
                <option key={language.value} value={language.value}>
                  {language.label}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <div className={styles.field}>
          <label className={styles.label} htmlFor={id('weg')}>
            {labels.weg}
          </label>
          <select className={styles.select} id={id('weg')} name="weg" defaultValue="email">
            {kontaktWege.map((weg) => (
              <option key={weg.value} value={weg.value}>
                {weg.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. Beschreibung */}
      <div className={styles.field}>
        <label className={styles.label} htmlFor={id('nachricht')}>
          {labels.nachricht}
        </label>
        <textarea
          className={styles.textarea}
          id={id('nachricht')}
          name="nachricht"
          rows={7}
          required
          maxLength={4000}
          aria-invalid={errors.nachricht ? true : undefined}
          aria-describedby={
            errors.nachricht ? `${id('nachricht-fehler')} ${id('nachricht-hinweis')}` : id('nachricht-hinweis')
          }
        />
        {errors.nachricht ? (
          <p className={styles.error} id={id('nachricht-fehler')}>
            {errors.nachricht}
          </p>
        ) : null}
        <p className={styles.fieldHint} id={id('nachricht-hinweis')}>
          {kontaktPage.hints.nachricht}
        </p>
      </div>

      {/* Unsichtbares Feld gegen automatisierte Einsendungen. */}
      <div className={styles.trap} aria-hidden="true">
        <label htmlFor={id('fax')}>Fax (bitte leer lassen)</label>
        <input id={id('fax')} name="fax" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {/* 4. Einverständnis */}
      <div className={styles.field}>
        <label className={styles.consent}>
          <input
            type="checkbox"
            name="datenschutz"
            required
            aria-invalid={errors.datenschutz ? true : undefined}
            aria-describedby={errors.datenschutz ? id('datenschutz-fehler') : undefined}
          />
          <span>
            {privacyLabel ?? kontaktPage.privacyCheckboxLabel}{' '}
            <Link href="/datenschutz">Datenschutzerklärung</Link>
          </span>
        </label>
        {errors.datenschutz ? (
          <p className={styles.error} id={id('datenschutz-fehler')}>
            {errors.datenschutz}
          </p>
        ) : null}
      </div>

      <p className={styles.confidentiality}>{confidentiality ?? kontaktPage.confidentiality}</p>
      <p className={styles.fieldHint}>{kontaktPage.noAttachments}</p>

      <div className={styles.actions}>
        <Button type="submit" variant="primary" withArrow disabled={status === 'sending'}>
          {status === 'sending' ? labels.submitting : labels.submit}
        </Button>
        <span className="visually-hidden" role="status" aria-live="polite">
          {status === 'sending' ? labels.submitting : ''}
        </span>
      </div>
    </form>
  )
}
