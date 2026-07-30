import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import styles from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'invert' | 'invertOutline'

function classNames(variant: ButtonVariant, full: boolean, extra?: string) {
  return [styles.base, styles[variant], full ? styles.full : null, extra]
    .filter(Boolean)
    .join(' ')
}

/** Dezenter Pfeil. `aria-hidden`, weil die Richtung keine Information trägt. */
function Arrow() {
  return (
    <svg
      className={styles.arrow}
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

type LinkButtonProps = {
  href: string
  children: ReactNode
  variant?: ButtonVariant
  withArrow?: boolean
  full?: boolean
  className?: string
} & Omit<ComponentProps<typeof Link>, 'href' | 'className' | 'children'>

export function LinkButton({
  href,
  children,
  variant = 'primary',
  withArrow = true,
  full = false,
  className,
  ...rest
}: LinkButtonProps) {
  const isExternal = /^https?:\/\//.test(href)

  if (isExternal) {
    return (
      <a
        href={href}
        className={classNames(variant, full, className)}
        rel="noopener noreferrer"
        target="_blank"
        {...rest}
      >
        <span>{children}</span>
        {withArrow ? <Arrow /> : null}
      </a>
    )
  }

  return (
    <Link href={href} className={classNames(variant, full, className)} {...rest}>
      <span>{children}</span>
      {withArrow ? <Arrow /> : null}
    </Link>
  )
}

type ButtonProps = {
  children: ReactNode
  variant?: ButtonVariant
  withArrow?: boolean
  full?: boolean
  className?: string
} & ComponentProps<'button'>

export function Button({
  children,
  variant = 'primary',
  withArrow = false,
  full = false,
  className,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button type={type} className={classNames(variant, full, className)} {...rest}>
      <span>{children}</span>
      {withArrow ? <Arrow /> : null}
    </button>
  )
}
