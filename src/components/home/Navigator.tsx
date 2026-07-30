import Link from 'next/link'
import { navigator as nav } from '@/content/home'
import { Section, SectionHeading } from '@/components/ui/Section'
import { isConfirmed, showReviewMarkers } from '@/content/site'
import { globalStrings } from '@/content/misc'
import styles from './Navigator.module.css'

function Arrow() {
  return (
    <svg
      className={styles.arrow}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
    >
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  )
}

/**
 * Situationsauswahl.
 *
 * Zweck: Der Besucher soll innerhalb der ersten zwei Bildschirmhöhen seinen
 * Weg erkennen. Deshalb Situationen in der Ich-Form statt Leistungsnamen.
 *
 * Die Karte „Ich bin selbständig oder gründe“ nennt die Gründungsberatung nur,
 * wenn diese als formale Leistung bestätigt ist.
 */
export function Navigator() {
  return (
    <Section id={nav.id} surface="paper" labelledBy="navigator-titel">
      <SectionHeading
        id="navigator-titel"
        eyebrow={nav.eyebrow}
        title={nav.h2}
        intro={nav.intro}
      />

      <ul className={styles.list}>
        {nav.options.map((option, index) => {
          const showGruendung =
            !('confirmSuffix' in option) ||
            isConfirmed('companyFormationService') ||
            showReviewMarkers()

          const title =
            'confirmSuffix' in option && !showGruendung
              ? 'Ich bin selbständig'
              : option.title

          const text =
            'confirmSuffix' in option && !isConfirmed('companyFormationService') && showReviewMarkers()
              ? `${option.text} [${globalStrings.reviewMarker}: Gründungsberatung]`
              : option.text

          return (
            <li key={option.href} className={styles.item}>
              <Link href={option.href} className={styles.link}>
                <span className={styles.index} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={styles.body}>
                  <span className={styles.title} style={{ display: 'block' }}>
                    {title}
                  </span>
                  <span className={styles.text} style={{ display: 'block' }}>
                    {text}
                  </span>
                </span>
                <Arrow />
              </Link>
            </li>
          )
        })}
      </ul>
    </Section>
  )
}
