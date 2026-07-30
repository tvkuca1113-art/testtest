import styles from './Process.module.css'

export type Step = {
  number?: string
  title: string
  text: string
}

/**
 * Ablaufdarstellung. Semantisch eine geordnete Liste, damit die Reihenfolge
 * auch ohne die visuelle Linie erkennbar bleibt.
 */
export function ProcessSteps({
  steps,
  headingLevel = 3,
}: {
  steps: readonly Step[]
  headingLevel?: 2 | 3 | 4
}) {
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4'

  return (
    <div className={styles.wrapper}>
      {/* Dekorative Linie außerhalb der Liste: <ol> erlaubt nur <li>. */}
      <div className={styles.rails} aria-hidden="true">
        <span className={styles.track} />
        <span className={styles.progress} />
      </div>
      <ol className={styles.list}>
        {steps.map((step, index) => (
          <li key={step.title} className={styles.step}>
            <span className={styles.number}>{step.number ?? String(index + 1).padStart(2, '0')}</span>
            <Heading className={styles.title}>{step.title}</Heading>
            <p className={styles.text}>{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
