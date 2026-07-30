'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { cookiePage } from '@/content/legal'
import { analyticsConfigured, writeConsent } from '@/lib/consent'
import { useConsent } from '@/lib/use-consent'
import styles from './Consent.module.css'

/**
 * Einstellungsseite für die Einwilligung.
 *
 * Der gespeicherte Zustand kommt aus useSyncExternalStore. Lokal wird nur die
 * noch nicht gespeicherte Auswahl gehalten (`draft`) — abgeleitet, nicht
 * synchronisiert.
 *
 * Die notwendige Kategorie ist fest und nicht abwählbar; das wird sichtbar
 * ausgewiesen und nicht als deaktiviertes Kontrollkästchen versteckt.
 */
export function CookieSettings() {
  const stored = useConsent()
  const [draft, setDraft] = useState<boolean | null>(null)
  const [saved, setSaved] = useState(false)

  const configured = analyticsConfigured()
  const statistics = draft ?? stored.statistics

  const save = (value: boolean) => {
    writeConsent(value)
    setDraft(value)
    setSaved(true)
  }

  return (
    <div className={styles.settings}>
      {cookiePage.categories.map((category) => (
        <section
          key={category.key}
          className={styles.category}
          aria-labelledby={`cat-${category.key}`}
        >
          <div className={styles.categoryHead}>
            <h2 id={`cat-${category.key}`} className={styles.categoryTitle}>
              {category.title}
            </h2>
            {category.required ? (
              <span className={styles.fixedLabel}>Immer aktiv</span>
            ) : (
              <label className={styles.toggle}>
                <input
                  type="checkbox"
                  checked={statistics}
                  disabled={!configured}
                  onChange={(event) => {
                    setDraft(event.target.checked)
                    setSaved(false)
                  }}
                />
                {statistics ? 'Eingewilligt' : 'Nicht eingewilligt'}
              </label>
            )}
          </div>

          <p className={styles.categoryBody}>{category.body}</p>

          {category.items.length > 0 ? (
            <div className="scroll-x">
              <table className={styles.table}>
                <caption className="visually-hidden">
                  Gespeicherte Einträge der Kategorie {category.title}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Name</th>
                    <th scope="col">Zweck</th>
                    <th scope="col">Ablage</th>
                    <th scope="col">Dauer</th>
                  </tr>
                </thead>
                <tbody>
                  {category.items.map((item) => (
                    <tr key={item.name}>
                      <td>
                        <code>{item.name}</code>
                      </td>
                      <td>{item.purpose}</td>
                      <td>{item.storage}</td>
                      <td>{item.duration}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          {'inactiveNote' in category && !configured ? (
            <p className={styles.inactive}>{category.inactiveNote}</p>
          ) : null}
        </section>
      ))}

      <div className={styles.actions}>
        <Button variant="primary" onClick={() => save(statistics)} disabled={!configured}>
          {cookiePage.saveLabel}
        </Button>
        <Button variant="secondary" onClick={() => save(false)}>
          {cookiePage.rejectLabel}
        </Button>
        {configured ? (
          <Button variant="quiet" onClick={() => save(true)}>
            {cookiePage.acceptLabel}
          </Button>
        ) : null}
      </div>

      <div className={styles.status} role="status" aria-live="polite">
        <strong>{cookiePage.currentStateHeading}: </strong>
        {configured ? (
          <>
            Reichweitenmessung {statistics ? 'eingewilligt' : 'nicht eingewilligt'}.
            {stored.decidedAt
              ? ` Entschieden am ${new Date(stored.decidedAt).toLocaleDateString('de-DE')}.`
              : ''}
          </>
        ) : (
          <>
            Es ist keine Reichweitenmessung eingerichtet. Es wird nichts geladen und nichts
            gemessen.
          </>
        )}
        {saved ? <span className={styles.saved}> Gespeichert.</span> : null}
      </div>
    </div>
  )
}
