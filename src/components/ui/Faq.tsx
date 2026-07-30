import type { FaqItem } from '@/content/types'
import styles from './Faq.module.css'

/**
 * FAQ-Liste.
 *
 * Umsetzung mit <details>/<summary>: funktioniert ohne JavaScript, wird von
 * Screenreadern als aufklappbarer Bereich angekündigt und ist mit Tastatur
 * bedienbar (Enter/Leertaste). Der erste Eintrag ist absichtlich geschlossen,
 * damit die Liste als Ganzes überblickbar bleibt.
 */
export function FaqList({
  items,
  disclaimer,
  headingLevel = 3,
}: {
  items: readonly FaqItem[]
  disclaimer?: string
  headingLevel?: 2 | 3 | 4
}) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4'

  if (items.length === 0) return null

  return (
    <div>
      <div className={styles.list}>
        {items.map((item) => (
          <details key={item.q} className={styles.item} name="faq">
            <summary className={styles.summary}>
              <Heading
                style={{
                  font: 'inherit',
                  margin: 0,
                  letterSpacing: 'inherit',
                  display: 'inline',
                }}
              >
                {item.q}
              </Heading>
              <span className={styles.icon} aria-hidden="true" />
            </summary>
            <div className={styles.answer}>
              <p>{item.a}</p>
            </div>
          </details>
        ))}
      </div>
      {disclaimer ? <p className={styles.disclaimer}>{disclaimer}</p> : null}
    </div>
  )
}
