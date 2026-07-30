import Link from 'next/link'
import { globalStrings } from '@/content/misc'
import { footerNav } from '@/content/navigation'
import { confirmations, practice } from '@/content/site'
import styles from './Footer.module.css'

/**
 * Das Jahr wird beim Build ermittelt. Damit die Angabe nicht veraltet, gehört
 * ein jährlicher Rebuild in die Wartungsliste (docs/16-post-launch-30-days.md).
 * Ein clientseitig gesetztes Jahr würde eine Hydration-Abweichung erzeugen.
 */
const BUILD_YEAR = new Date().getFullYear()

type FooterLink = { label: string; href: string; requires?: keyof typeof confirmations }

function Column({ heading, links }: { heading: string; links: readonly FooterLink[] }) {
  const visible = links.filter((link) => (link.requires ? confirmations[link.requires] : true))
  if (visible.length === 0) return null

  return (
    <div>
      <h2 className={styles.columnHeading}>{heading}</h2>
      <ul className={styles.list}>
        {visible.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={styles.link}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className={styles.footer} data-invert>
      <div className="container">
        <div className={styles.top}>
          <div>
            <span className={styles.brandLine1}>{practice.logoLine1}</span>
            <span className={styles.brandLine2}>{practice.logoLine2}</span>
            <p className={styles.credential}>{practice.credentialLine}</p>

            <address className={styles.address}>
              <span className={styles.addressBlock}>
                <span className={styles.label}>{practice.legalName}</span>
                <span>{practice.address.street}</span>
                <span>
                  {practice.address.postalCode} {practice.address.city}
                </span>
              </span>

              <span className={styles.addressBlock}>
                <span className={styles.label}>Telefon</span>
                <a href={`tel:${practice.phone.e164}`} className={styles.contactLink}>
                  {practice.phone.display}
                </a>
              </span>

              <span className={styles.addressBlock}>
                <span className={styles.label}>Unternehmen und allgemeine Anfragen</span>
                <a href={`mailto:${practice.email.general}`} className={styles.contactLink}>
                  {practice.email.general}
                </a>
              </span>

              <span className={styles.addressBlock}>
                <span className={styles.label}>Private Einkommensteuer</span>
                <a href={`mailto:${practice.email.privateIncomeTax}`} className={styles.contactLink}>
                  {practice.email.privateIncomeTax}
                </a>
              </span>
            </address>

            <div className={styles.hours} style={{ marginTop: 'var(--space-l)' }}>
              <span className={styles.label}>Sprechzeiten</span>
              {practice.openingHours.map((entry) => (
                <span key={entry.days} className={styles.hoursRow}>
                  <span className={styles.hoursDays}>{entry.days}</span>
                  <span>{entry.time}</span>
                </span>
              ))}
              <span className={styles.hoursNote}>{practice.openingHoursNote}</span>
            </div>
          </div>

          <nav className={styles.columns} aria-label={globalStrings.footerNavLabel}>
            <Column heading={footerNav.leistungen.heading} links={footerNav.leistungen.links} />
            <Column heading={footerNav.kanzlei.heading} links={footerNav.kanzlei.links} />
            <Column heading={footerNav.wissen.heading} links={footerNav.wissen.links} />
            <Column heading={footerNav.rechtliches.heading} links={footerNav.rechtliches.links} />
          </nav>
        </div>

        <div className={styles.bottom}>
          <p className={styles.disclaimer}>
            {globalStrings.legalDisclaimerShort} Eine Beurteilung ist nur auf Grundlage des konkreten
            Sachverhalts möglich. Die Berufsbezeichnung „Steuerberaterin“ ist gesetzlich geschützt;
            die berufsrechtlichen Angaben stehen im{' '}
            <Link href="/impressum" className={styles.socialLink}>
              Impressum
            </Link>
            .
          </p>

          <div className={styles.meta}>
            <div className={styles.social}>
              <a
                href={practice.social.facebook}
                className={styles.socialLink}
                rel="noopener noreferrer"
                target="_blank"
              >
                Facebook
              </a>
              <a
                href={practice.social.instagram}
                className={styles.socialLink}
                rel="noopener noreferrer"
                target="_blank"
              >
                Instagram
              </a>
            </div>
            <p className={styles.noEmbedNote}>
              Externe Links. Es sind keine Inhalte sozialer Netzwerke eingebettet, es werden ohne
              Ihren Klick keine Daten übertragen.
            </p>
            <span>
              © {BUILD_YEAR} {practice.legalName}
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
