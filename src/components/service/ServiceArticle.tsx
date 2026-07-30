import { globalStrings } from '@/content/misc'
import { relatedPages } from '@/content/services'
import type { ServicePage } from '@/content/types'
import { LinkButton } from '@/components/ui/Button'
import { CardGrid, CheckList, DefinitionList, LinkCard, Note } from '@/components/ui/Card'
import { FaqList } from '@/components/ui/Faq'
import { ProcessSteps } from '@/components/ui/Process'
import styles from './ServiceArticle.module.css'

/**
 * Vorlage für alle Leistungsseiten.
 *
 * Reihenfolge der Abschnitte:
 *   1. Ausgangslage (konkrete Situation, keine Leistungsdefinition)
 *   2. Für wen die Beratung geeignet ist
 *   3. Welche Aufgaben übernommen werden
 *   4. Welche Informationen benötigt werden
 *   5. Wie die Zusammenarbeit funktioniert
 *   6. Welche Entscheidungen früh besprochen werden sollten
 *   7. Grenzen der Leistung
 *   8. Häufige Fragen
 *   9. Anfrage
 *  10. Verwandte Themen
 *
 * Abschnitte ohne Inhalt entfallen vollständig — es gibt keine leeren Blöcke.
 */
export function ServiceArticle({ service }: { service: ServicePage }) {
  const related = relatedPages(service)
  const titleLines = service.h1.split('\n')

  /* Abschnittsübersicht in der Randspalte: nur Abschnitte, die es gibt. */
  const sections = [
    { id: 'situation', label: service.situation.heading },
    { id: 'fuer-wen', label: service.forWhom.heading },
    { id: 'leistungen', label: service.scope.heading },
    service.needed ? { id: 'unterlagen', label: service.needed.heading } : null,
    service.process ? { id: 'ablauf', label: service.process.heading } : null,
    service.decisions ? { id: 'entscheidungen', label: service.decisions.heading } : null,
    service.boundaries ? { id: 'grenzen', label: service.boundaries.heading } : null,
    service.faq.length > 0 ? { id: 'fragen', label: 'Häufige Fragen' } : null,
  ].filter((entry): entry is { id: string; label: string } => entry !== null)

  return (
    <article>
      <header className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <div>
            <span className={styles.eyebrow}>{service.eyebrow}</span>
            <h1 className={styles.title}>
              {titleLines.map((line, index) => (
                <span key={line} className={styles.titleLine}>
                  {line}
                  {index < titleLines.length - 1 ? ' ' : null}
                </span>
              ))}
            </h1>
            <p className={styles.lead}>{service.lead}</p>
          </div>

          <nav className={styles.aside} aria-label={globalStrings.onThisPage}>
            <p className={styles.asideHeading}>{globalStrings.onThisPage}</p>
            <ul className={styles.asideList}>
              {sections.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className={styles.asideLink}>
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div className="container">
        {/* 1. Ausgangslage */}
        <section className={styles.block} id="situation" aria-labelledby="situation-titel">
          <div className={styles.blockGrid}>
            <h2 id="situation-titel" className={styles.blockHeading}>
              {service.situation.heading}
            </h2>
            <div className={`${styles.blockBody} ${styles.situationBody}`}>
              {service.situation.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>
        </section>

        {/* 2. Für wen */}
        <section className={styles.block} id="fuer-wen" aria-labelledby="fuer-wen-titel">
          <div className={styles.blockGrid}>
            <h2 id="fuer-wen-titel" className={styles.blockHeading}>
              {service.forWhom.heading}
            </h2>
            <div className={styles.blockBody}>
              {service.forWhom.intro ? <p className={styles.intro}>{service.forWhom.intro}</p> : null}
              <CheckList items={service.forWhom.items} />
            </div>
          </div>
        </section>

        {/* 3. Leistungsumfang */}
        <section className={styles.block} id="leistungen" aria-labelledby="leistungen-titel">
          <div className={styles.blockGrid}>
            <h2 id="leistungen-titel" className={styles.blockHeading}>
              {service.scope.heading}
            </h2>
            <div className={styles.blockBody}>
              {service.scope.intro ? <p className={styles.intro}>{service.scope.intro}</p> : null}
              <DefinitionList items={service.scope.items} />
            </div>
          </div>
        </section>

        {/* 4. Unterlagen */}
        {service.needed ? (
          <section className={styles.block} id="unterlagen" aria-labelledby="unterlagen-titel">
            <div className={styles.blockGrid}>
              <h2 id="unterlagen-titel" className={styles.blockHeading}>
                {service.needed.heading}
              </h2>
              <div className={styles.blockBody}>
                {service.needed.intro ? <Note>{service.needed.intro}</Note> : null}
                <CheckList items={service.needed.items} />
              </div>
            </div>
          </section>
        ) : null}

        {/* 5. Ablauf */}
        {service.process ? (
          <section className={styles.block} id="ablauf" aria-labelledby="ablauf-titel">
            <div className={styles.blockGrid}>
              <h2 id="ablauf-titel" className={styles.blockHeading}>
                {service.process.heading}
              </h2>
              <div className={styles.blockBody}>
                {service.process.intro ? <p className={styles.intro}>{service.process.intro}</p> : null}
                <ProcessSteps
                  steps={service.process.steps.map((step) => ({
                    title: step.label,
                    text: step.text,
                  }))}
                />
              </div>
            </div>
          </section>
        ) : null}

        {/* 6. Entscheidungen */}
        {service.decisions ? (
          <section className={styles.block} id="entscheidungen" aria-labelledby="entscheidungen-titel">
            <div className={styles.blockGrid}>
              <h2 id="entscheidungen-titel" className={styles.blockHeading}>
                {service.decisions.heading}
              </h2>
              <div className={styles.blockBody}>
                {service.decisions.intro ? (
                  <p className={styles.intro}>{service.decisions.intro}</p>
                ) : null}
                <CheckList items={service.decisions.items} />
              </div>
            </div>
          </section>
        ) : null}

        {/* 7. Grenzen */}
        {service.boundaries ? (
          <section className={styles.block} id="grenzen" aria-labelledby="grenzen-titel">
            <div className={styles.blockGrid}>
              <h2 id="grenzen-titel" className={styles.blockHeading}>
                {service.boundaries.heading}
              </h2>
              <div className={styles.blockBody}>
                {service.boundaries.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        {/* 8. Fragen */}
        {service.faq.length > 0 ? (
          <section className={styles.block} id="fragen" aria-labelledby="fragen-titel">
            <div className={styles.blockGrid}>
              <h2 id="fragen-titel" className={styles.blockHeading}>
                Häufige Fragen
              </h2>
              <div className={styles.blockBody}>
                <FaqList items={service.faq} disclaimer={globalStrings.legalDisclaimerShort} />
              </div>
            </div>
          </section>
        ) : null}
      </div>

      {/* 9. Anfrage */}
      <section className={styles.ctaBlock} aria-labelledby="cta-titel" data-invert>
        <div className={`container ${styles.ctaGrid}`}>
          <div>
            <h2 id="cta-titel" className={styles.ctaHeading}>
              {service.cta.heading}
            </h2>
            <p className={styles.ctaBody}>{service.cta.body}</p>
          </div>
          <div className={styles.ctaActions}>
            <LinkButton href="/kontakt" variant="invert">
              Anfrage senden
            </LinkButton>
            <LinkButton href="/digitale-zusammenarbeit" variant="invertOutline" withArrow={false}>
              Ablauf ansehen
            </LinkButton>
          </div>
        </div>
      </section>

      {/* 10. Querverweise */}
      {related.length > 0 ? (
        <section className={styles.related} aria-labelledby="verwandt-titel">
          <div className="container">
            <h2 id="verwandt-titel" className={styles.relatedHeading}>
              {globalStrings.relatedHeading}
            </h2>
            <CardGrid>
              {related.map((page) => (
                <LinkCard
                  key={page.href}
                  href={page.href}
                  title={page.title}
                  text={page.hint}
                  meta="Ansehen"
                />
              ))}
            </CardGrid>
          </div>
        </section>
      ) : null}
    </article>
  )
}

/**
 * Hub-Seiten verwenden dieselbe Optik für die Liste der Unterseiten.
 *
 * `headingLevel` ist einstellbar, weil die Karten je nach Seite auf einer
 * anderen Ebene stehen: direkt unter der H1 sind sie H2, unterhalb einer
 * Zwischenüberschrift H3. Eine feste Ebene würde Sprünge in der
 * Überschriftenhierarchie erzeugen.
 */
export function HubServiceList({
  services,
  headingLevel = 2,
}: {
  services: { slug: string; navLabel: string; lead: string }[]
  headingLevel?: 2 | 3 | 4
}) {
  return (
    <CardGrid columns="two">
      {services.map((service) => (
        <LinkCard
          key={service.slug}
          href={`/${service.slug}`}
          title={service.navLabel}
          text={service.lead}
          meta="Zur Leistung"
          serif
          headingLevel={headingLevel}
        />
      ))}
    </CardGrid>
  )
}

export function HubClosing({
  heading,
  body,
  href = '/kontakt',
  label = 'Anliegen schildern',
}: {
  heading: string
  body: string
  href?: string
  label?: string
}) {
  const lines = heading.split('\n')
  return (
    <section className={styles.ctaBlock} aria-labelledby="hub-cta-titel" data-invert>
      <div className={`container ${styles.ctaGrid}`}>
        <div>
          <h2 id="hub-cta-titel" className={styles.ctaHeading}>
            {lines.map((line, index) => (
              <span key={line} style={{ display: 'block' }}>
                {line}
                {index < lines.length - 1 ? ' ' : null}
              </span>
            ))}
          </h2>
          <p className={styles.ctaBody}>{body}</p>
        </div>
        <div className={styles.ctaActions}>
          <LinkButton href={href} variant="invert">
            {label}
          </LinkButton>
        </div>
      </div>
    </section>
  )
}
