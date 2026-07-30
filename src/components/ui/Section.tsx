import type { ReactNode } from 'react'
import styles from './Section.module.css'

export type Surface = 'paper' | 'linen' | 'sage' | 'teal' | 'ink'

type SectionProps = {
  children: ReactNode
  surface?: Surface
  tight?: boolean
  /** Haarlinie am oberen Rand — für Abschnitte auf gleicher Fläche. */
  rule?: boolean
  id?: string
  /** `aria-labelledby` auf die Überschrift des Abschnitts. */
  labelledBy?: string
  className?: string
}

export function Section({
  children,
  surface = 'paper',
  tight = false,
  rule = false,
  id,
  labelledBy,
  className,
}: SectionProps) {
  const isInvert = surface === 'teal' || surface === 'ink'
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      data-invert={isInvert ? '' : undefined}
      className={[
        styles.section,
        styles[surface],
        tight ? styles.tight : null,
        rule ? styles.rule : null,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="container">{children}</div>
    </section>
  )
}

type HeadingProps = {
  eyebrow?: string
  /** Mehrere Zeilen erzeugen kontrollierte Umbrüche in der Satzführung. */
  title: string | readonly string[]
  intro?: string | readonly string[]
  id: string
  level?: 1 | 2 | 3
  /** Überschrift und Einleitung untereinander statt zweispaltig. */
  stacked?: boolean
  wide?: boolean
}

export function SectionHeading({
  eyebrow,
  title,
  intro,
  id,
  level = 2,
  stacked = false,
  wide = false,
}: HeadingProps) {
  const lines = typeof title === 'string' ? [title] : title
  const introLines = intro === undefined ? [] : typeof intro === 'string' ? [intro] : intro
  const Tag = (`h${level}` as const) satisfies 'h1' | 'h2' | 'h3'

  return (
    <div className={[styles.header, stacked ? styles.headerStacked : null].filter(Boolean).join(' ')}>
      <div>
        {eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
        <Tag id={id} className={[styles.title, wide ? styles.titleWide : null].filter(Boolean).join(' ')}>
          {/* Leerzeichen zwischen den Zeilen, damit Screenreader und
              Kopierfunktion nicht "Steuern.Klare" lesen. */}
          {lines.map((line, index) => (
            <span key={line} style={{ display: 'block' }}>
              {line}
              {index < lines.length - 1 ? ' ' : null}
            </span>
          ))}
        </Tag>
      </div>
      {introLines.length > 0 ? (
        <div>
          {introLines.map((line) => (
            <p key={line} className={styles.intro}>
              {line}
            </p>
          ))}
        </div>
      ) : null}
    </div>
  )
}

export function SectionFooter({ children }: { children: ReactNode }) {
  return <div className={styles.footer}>{children}</div>
}
