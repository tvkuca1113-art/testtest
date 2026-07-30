import Link from 'next/link'
import type { ReactNode } from 'react'
import type { LabeledItem } from '@/content/types'
import styles from './Card.module.css'

export function CardGrid({
  children,
  columns = 'auto',
}: {
  children: ReactNode
  columns?: 'auto' | 'two'
}) {
  return (
    <div className={[styles.grid, columns === 'two' ? styles.gridTwo : null].filter(Boolean).join(' ')}>
      {children}
    </div>
  )
}

function MetaArrow() {
  return (
    <svg
      className={styles.cardMetaArrow}
      viewBox="0 0 16 16"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
    >
      <path d="M2 8h11M9 4l4 4-4 4" />
    </svg>
  )
}

type LinkCardProps = {
  href: string
  title: string
  text?: string
  meta?: string
  serif?: boolean
  headingLevel?: 2 | 3 | 4
}

/**
 * Verweiskarte. Die gesamte Karte ist ein Link — dadurch gibt es genau ein
 * fokussierbares Element und eine große Zielfläche (weit über 44 px).
 */
export function LinkCard({
  href,
  title,
  text,
  meta,
  serif = false,
  headingLevel = 3,
}: LinkCardProps) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4'
  return (
    <Link href={href} className={[styles.card, styles.linkCard].join(' ')}>
      <Heading className={[styles.cardTitle, serif ? styles.cardTitleSerif : null].filter(Boolean).join(' ')}>
        {title}
      </Heading>
      {text ? <p className={styles.cardText}>{text}</p> : null}
      {meta ? (
        <span className={styles.cardMeta}>
          {meta}
          <MetaArrow />
        </span>
      ) : null}
    </Link>
  )
}

export function InfoCard({
  title,
  children,
  headingLevel = 3,
  serif = false,
}: {
  title: string
  children: ReactNode
  headingLevel?: 2 | 3 | 4
  serif?: boolean
}) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4'
  return (
    <div className={styles.card}>
      <Heading className={[styles.cardTitle, serif ? styles.cardTitleSerif : null].filter(Boolean).join(' ')}>
        {title}
      </Heading>
      {children}
    </div>
  )
}

/** Label-plus-Erläuterung als Definitionsliste — semantisch korrekt. */
export function DefinitionList({ items }: { items: readonly LabeledItem[] }) {
  return (
    <dl className={styles.definitionList}>
      {items.map((item) => (
        <div key={item.label} className={styles.definitionRow}>
          <dt className={styles.definitionLabel}>{item.label}</dt>
          <dd className={styles.definitionText}>{item.text}</dd>
        </div>
      ))}
    </dl>
  )
}

export function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className={styles.checkList}>
      {items.map((item) => (
        <li key={item} className={styles.checkItem}>
          {item}
        </li>
      ))}
    </ul>
  )
}

export function Note({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className={styles.note}>
      {title ? <p className={styles.noteTitle}>{title}</p> : null}
      <div className={styles.noteText}>{children}</div>
    </div>
  )
}

export function EmptyState({ heading, body }: { heading: string; body: string }) {
  return (
    <div className={styles.empty}>
      <p className={styles.emptyTitle}>{heading}</p>
      <p className={styles.emptyText}>{body}</p>
    </div>
  )
}
