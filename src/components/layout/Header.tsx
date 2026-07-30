'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { globalStrings } from '@/content/misc'
import { visibleNav } from '@/content/navigation'
import { practice } from '@/content/site'
import { LinkButton } from '@/components/ui/Button'
import styles from './Header.module.css'

const DESKTOP_QUERY = '(min-width: 64rem)'

function Chevron() {
  return (
    <svg
      className={styles.chevron}
      viewBox="0 0 12 12"
      aria-hidden="true"
      focusable="false"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="square"
    >
      <path d="M2 4.5 6 8.5l4-4" />
    </svg>
  )
}

export function Header() {
  const pathname = usePathname()
  const nav = visibleNav()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [openGroup, setOpenGroup] = useState<string | null>(null)
  const [scrolled, setScrolled] = useState(false)

  const headerRef = useRef<HTMLElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const burgerRef = useRef<HTMLButtonElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const isDesktop = useCallback(
    () => typeof window !== 'undefined' && window.matchMedia(DESKTOP_QUERY).matches,
    [],
  )

  /* Beim Seitenwechsel schließen — sonst bleibt das Menü über der neuen Seite.
     Umgesetzt als Zustandsanpassung während des Renderns (nicht im Effekt):
     React verwirft den Render und rechnet direkt mit den neuen Werten weiter,
     ohne dass ein Zwischenzustand sichtbar wird. */
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setMobileOpen(false)
    setOpenGroup(null)
  }

  /* Dezente Randlinie, sobald gescrollt wurde. */
  useEffect(() => {
    let frame = 0
    const onScroll = () => {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        setScrolled(window.scrollY > 8)
        frame = 0
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  /* Scrollen des Hintergrunds unterbinden, solange der Dialog offen ist. */
  useEffect(() => {
    if (mobileOpen) {
      document.body.setAttribute('data-scroll-locked', 'true')
    } else {
      document.body.removeAttribute('data-scroll-locked')
    }
    return () => document.body.removeAttribute('data-scroll-locked')
  }, [mobileOpen])

  /* Escape schließt: erst ein offenes Untermenü, dann den Dialog. */
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (openGroup) {
        setOpenGroup(null)
        return
      }
      if (mobileOpen) {
        setMobileOpen(false)
        burgerRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen, openGroup])

  /* Klick außerhalb schließt das Desktop-Untermenü. */
  useEffect(() => {
    if (!openGroup) return
    const onPointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpenGroup(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    return () => document.removeEventListener('pointerdown', onPointerDown)
  }, [openGroup])

  /* Fokusfalle im mobilen Dialog. Tab bleibt innerhalb von Kopfzeile + Menü. */
  useEffect(() => {
    if (!mobileOpen) return

    const container = headerRef.current
    if (!container) return

    const firstLink = navRef.current?.querySelector<HTMLElement>('a, button')
    firstLink?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const focusables = Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null)

      if (focusables.length === 0) return
      const first = focusables[0]
      const last = focusables[focusables.length - 1]
      if (!first || !last) return

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [mobileOpen])

  const clearCloseTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current)
      closeTimer.current = null
    }
  }

  /* Auf dem Desktop öffnet Hover zusätzlich zum Klick. Ein kurzer Verzug beim
     Verlassen verhindert, dass das Panel bei diagonalen Mausbewegungen
     zuklappt. Tastatur- und Klickbedienung bleiben davon unberührt. */
  const handleMouseEnter = (href: string, hasChildren: boolean) => {
    if (!hasChildren || !isDesktop()) return
    clearCloseTimer()
    setOpenGroup(href)
  }

  const handleMouseLeave = () => {
    if (!isDesktop()) return
    clearCloseTimer()
    closeTimer.current = setTimeout(() => setOpenGroup(null), 180)
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header
      ref={headerRef}
      className={styles.header}
      data-scrolled={scrolled ? 'true' : 'false'}
      data-open={mobileOpen ? 'true' : 'false'}
    >
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand} aria-label={`${practice.displayName} — Startseite`}>
          <span className={styles.brandLine1}>{practice.logoLine1}</span>
          <span className={styles.brandLine2}>{practice.logoLine2}</span>
          <span className={styles.brandDescriptor}>{practice.descriptor}</span>
        </Link>

        <nav
          ref={navRef}
          id="hauptnavigation"
          className={styles.nav}
          data-open={mobileOpen ? 'true' : 'false'}
          aria-label={globalStrings.menuLabel}
        >
          <ul className={styles.navList}>
            {nav.map((group) => {
              const hasChildren = Boolean(group.children && group.children.length > 0)
              const panelId = `nav-panel-${group.href.replace(/\//g, '-')}`
              const expanded = openGroup === group.href

              return (
                <li
                  key={group.href}
                  className={styles.navItem}
                  onMouseEnter={() => handleMouseEnter(group.href, hasChildren)}
                  onMouseLeave={handleMouseLeave}
                >
                  {hasChildren ? (
                    <>
                      <button
                        type="button"
                        className={styles.navTrigger}
                        aria-expanded={expanded}
                        aria-controls={panelId}
                        data-active={isActive(group.href) ? 'true' : 'false'}
                        onClick={() => setOpenGroup(expanded ? null : group.href)}
                      >
                        {group.label}
                        <Chevron />
                      </button>

                      <div id={panelId} className={styles.panel} data-open={expanded ? 'true' : 'false'}>
                        {group.intro ? <p className={styles.panelIntro}>{group.intro}</p> : null}
                        <ul className={styles.panelList}>
                          {group.children?.map((child) => (
                            <li key={child.href} className={styles.panelItem}>
                              <Link
                                href={child.href}
                                className={styles.panelLink}
                                data-active={pathname === child.href ? 'true' : 'false'}
                                aria-current={pathname === child.href ? 'page' : undefined}
                              >
                                <span className={styles.panelLinkTitle}>{child.label}</span>
                                {child.hint ? (
                                  <span className={styles.panelLinkHint}>{child.hint}</span>
                                ) : null}
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <div className={styles.panelOverview}>
                          <Link href={group.href} className={styles.panelLink}>
                            <span className={styles.panelLinkTitle}>
                              {group.label} — Übersicht
                            </span>
                          </Link>
                        </div>
                      </div>
                    </>
                  ) : (
                    <Link
                      href={group.href}
                      className={styles.navLink}
                      data-active={isActive(group.href) ? 'true' : 'false'}
                      aria-current={pathname === group.href ? 'page' : undefined}
                    >
                      {group.label}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>

          {/* Nur im mobilen Dialog sichtbar; auf dem Desktop per CSS entfernt. */}
          <div className={styles.mobileFooter}>
            <LinkButton href="/kontakt" variant="primary" full>
              {globalStrings.headerCta}
            </LinkButton>
            <div className={styles.mobileContact}>
              <a href={`tel:${practice.phone.e164}`}>{practice.phone.display}</a>
              <a href={`mailto:${practice.email.general}`}>{practice.email.general}</a>
              <span>
                {practice.address.street}, {practice.address.postalCode} {practice.address.city}
              </span>
            </div>
          </div>
        </nav>

        <div className={styles.actions}>
          <a href={`tel:${practice.phone.e164}`} className={styles.phone}>
            {practice.phone.display}
          </a>
          <LinkButton href="/kontakt" variant="primary" withArrow={false} className={styles.headerCta}>
            {globalStrings.headerCta}
          </LinkButton>
          <button
            ref={burgerRef}
            type="button"
            className={styles.burger}
            aria-expanded={mobileOpen}
            aria-controls="hauptnavigation"
            aria-label={mobileOpen ? globalStrings.menuClose : globalStrings.menuOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            <span className={styles.burgerBox} aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
