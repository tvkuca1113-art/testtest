import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { LinkButton } from '@/components/ui/Button'
import { CheckList, Note } from '@/components/ui/Card'
import { Section } from '@/components/ui/Section'
import { globalStrings } from '@/content/misc'
import { getService } from '@/content/services'
import { confirmations } from '@/content/site'
import { articles, wissenHub } from '@/content/wissen'
import { articleSchema, jsonLd } from '@/lib/schema'
import { buildMetadata } from '@/lib/seo'
import styles from './article.module.css'

function published() {
  return articles.filter(
    (article) =>
      article.format === 'steuerklar' && (!article.requires || confirmations[article.requires]),
  )
}

export function generateStaticParams() {
  return published().map((article) => ({ slug: article.slug }))
}

export const dynamicParams = false

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const article = published().find((entry) => entry.slug === slug)
  if (!article) return {}
  return buildMetadata(article.seo, `/wissen/steuerklar/${article.slug}`)
}

export default async function Page({ params }: Props) {
  const { slug } = await params
  const article = published().find((entry) => entry.slug === slug)
  if (!article) notFound()

  const related = getService(article.relatedService)
  const format = (iso: string) => new Date(iso).toLocaleDateString('de-DE')

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Wissen', href: '/wissen' },
          { label: 'Steuerklar', href: '/wissen/steuerklar' },
          { label: article.title, href: `/wissen/steuerklar/${article.slug}` },
        ]}
      />

      <article>
        <Section surface="paper" tight labelledBy="beitrag-titel">
          <div className={styles.header}>
            <span className={styles.eyebrow}>Steuerklar</span>
            <h1 id="beitrag-titel" className={styles.title}>
              {article.title}
            </h1>
            <p className={styles.summaryLabel}>{globalStrings.situationHeading}</p>
            <p className={styles.summary}>{article.summary}</p>

            <dl className={styles.meta}>
              <div>
                <dt>{globalStrings.author}</dt>
                <dd>{article.author}</dd>
              </div>
              <div>
                <dt>Veröffentlicht</dt>
                <dd>
                  <time dateTime={article.published}>{format(article.published)}</time>
                </dd>
              </div>
              <div>
                <dt>{globalStrings.lastReviewed}</dt>
                <dd>
                  <time dateTime={article.reviewed}>{format(article.reviewed)}</time>
                </dd>
              </div>
            </dl>
          </div>

          <div className={styles.body}>
            <section aria-labelledby="betroffen-titel" className={styles.block}>
              <h2 id="betroffen-titel" className={styles.blockTitle}>
                {globalStrings.affectedHeading}
              </h2>
              <CheckList items={article.affected} />
            </section>

            <section aria-labelledby="bedeutung-titel" className={styles.block}>
              <h2 id="bedeutung-titel" className={styles.blockTitle}>
                {globalStrings.whatDoesItMean}
              </h2>
              <div className={styles.prose}>
                {article.relevance.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>

            <section aria-labelledby="pruefen-titel" className={styles.block}>
              <h2 id="pruefen-titel" className={styles.blockTitle}>
                {globalStrings.checksHeading}
              </h2>
              <CheckList items={article.checks} />
            </section>

            <div className={styles.disclaimer}>
              <Note title="Grenzen dieses Beitrags">
                {wissenHub.disclaimer} Dieser Beitrag enthält keine Empfehlung für einen konkreten
                Einzelfall.
              </Note>
            </div>

            {related ? (
              <div className={styles.related}>
                <p className={styles.relatedLabel}>Passende Leistung</p>
                <h2 className={styles.relatedTitle}>
                  <Link href={`/${related.slug}`}>{related.navLabel}</Link>
                </h2>
                <p className={styles.relatedText}>{related.lead}</p>
                <LinkButton href="/kontakt" variant="primary">
                  Anliegen schildern
                </LinkButton>
              </div>
            ) : null}
          </div>
        </Section>
      </article>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleSchema(article)) }}
      />
    </>
  )
}
