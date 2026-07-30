import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { LinkButton } from '@/components/ui/Button'
import { Section, SectionFooter, SectionHeading } from '@/components/ui/Section'
import { valuesPage } from '@/content/kanzlei'
import { buildMetadata } from '@/lib/seo'
import styles from './values.module.css'

export const metadata: Metadata = buildMetadata(valuesPage.seo, '/kanzlei/werte-und-arbeitsweise')

export default function Page() {
  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Kanzlei', href: '/kanzlei' },
          { label: 'Werte und Arbeitsweise', href: '/kanzlei/werte-und-arbeitsweise' },
        ]}
      />

      <Section surface="paper" labelledBy="werte-titel" tight>
        <SectionHeading
          id="werte-titel"
          eyebrow={valuesPage.eyebrow}
          title={valuesPage.h1.split('\n')}
          intro={valuesPage.lead}
          level={1}
        />

        <ol className={styles.list}>
          {valuesPage.values.map((value, index) => (
            <li key={value.title} className={styles.item}>
              <span className={styles.index} aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <div>
                <h2 className={styles.title}>{value.title}</h2>
                <p className={styles.text}>{value.text}</p>
                <p className={styles.test}>{value.test}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section surface="linen" labelledBy="berufsrecht-titel">
        <SectionHeading id="berufsrecht-titel" title={valuesPage.professionalHeading} stacked />
        <div className="prose">
          {valuesPage.professionalBody.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <SectionFooter>
          <LinkButton href={valuesPage.cta.href} variant="primary">
            {valuesPage.cta.label}
          </LinkButton>
        </SectionFooter>
      </Section>
    </>
  )
}
