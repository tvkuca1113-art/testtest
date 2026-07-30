'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { Button } from '@/components/ui/Button'
import { errorPage } from '@/content/misc'
import { practice } from '@/content/site'

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Keine Nutzerdaten protokollieren — nur die technische Kennung.
    console.error('Seitenfehler:', error.digest ?? error.message)
  }, [error])

  return (
    <section className="section">
      <div className="container">
        <span className="eyebrow">{errorPage.eyebrow}</span>
        <h1 className="display" style={{ fontSize: 'var(--step-display-l)', marginBottom: 'var(--space-l)' }}>
          {errorPage.h1}
        </h1>
        <p className="lead" style={{ marginBottom: 'var(--space-xl)' }}>
          {errorPage.lead}
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-m)', flexWrap: 'wrap' }}>
          <Button variant="primary" onClick={reset}>
            {errorPage.retryLabel}
          </Button>
          <Link href="/" className="muted">
            {errorPage.homeLabel}
          </Link>
        </div>
        <p className="muted" style={{ marginTop: 'var(--space-2xl)', maxWidth: 'var(--measure)' }}>
          {errorPage.contactNote} <a href={`tel:${practice.phone.e164}`}>{practice.phone.display}</a>
        </p>
      </div>
    </section>
  )
}
