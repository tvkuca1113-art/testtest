import { hero } from '@/content/home'
import { Bestaetigen } from '@/components/ui/Bestaetigen'
import { LinkButton } from '@/components/ui/Button'
import { SignatureField } from './SignatureField'
import styles from './Hero.module.css'

export function Hero() {
  return (
    <section className={styles.hero} aria-labelledby="hero-titel">
      <div className={`container ${styles.inner}`}>
        <div>
          <span className={styles.eyebrow}>{hero.eyebrow}</span>

          <h1 id="hero-titel" className={styles.title}>
            {/* Das Leerzeichen zwischen den Zeilen ist wichtig: Ohne es
                lesen Screenreader und Kopierfunktion die Zeilen zusammen
                ("Steuern.Klare"). Sichtbar wirkt es nicht, weil die Spans
                Blockelemente sind. */}
            {hero.h1.map((line, index) => (
              <span key={line} className={styles.titleLine}>
                {line}
                {index < hero.h1.length - 1 ? ' ' : null}
              </span>
            ))}
          </h1>

          <p className={styles.lead}>{hero.lead}</p>
          <p className={styles.audience}>{hero.audience}</p>

          <div className={styles.actions}>
            <LinkButton href={hero.primaryCta.href} variant="primary">
              {hero.primaryCta.label}
            </LinkButton>
            <LinkButton href={hero.secondaryCta.href} variant="secondary">
              {hero.secondaryCta.label}
            </LinkButton>
          </div>

          <div className={styles.credential}>
            <span className={styles.credentialName}>{hero.credentialName}</span>
            <span className={styles.credentialLine}>{hero.credentialLine}</span>
            <Bestaetigen
              requires="languagesBhs"
              hint="Beratungssprachen müssen vor Veröffentlichung bestätigt werden."
            >
              <span className={styles.languageLine}>{hero.languageLine}</span>
            </Bestaetigen>
          </div>

          <p className={styles.formNote}>{hero.formNote}</p>
        </div>

        <div className={styles.visual}>
          <SignatureField caption="Von Komplexität zu Klarheit: verstehen, ordnen, entscheiden." />
        </div>
      </div>
    </section>
  )
}
