import type { Metadata } from 'next'
import Link from 'next/link'
import { CardGrid, LinkCard } from '@/components/ui/Card'
import { Section, SectionHeading } from '@/components/ui/Section'
import { notFoundPage } from '@/content/misc'
import { practice } from '@/content/site'

export const metadata: Metadata = {
  title: 'Seite nicht gefunden | Kanzlei Jasmina Hodzic',
  description:
    'Die aufgerufene Seite existiert nicht mehr oder hat eine neue Adresse. Diese Wege führen weiter.',
  robots: { index: false, follow: true },
}

export default function NotFound() {
  return (
    <Section surface="paper" labelledBy="nf-titel">
      <SectionHeading
        id="nf-titel"
        eyebrow={notFoundPage.eyebrow}
        title={notFoundPage.h1.split('\n')}
        intro={notFoundPage.lead}
        level={1}
      />

      <h2
        style={{
          fontSize: '0.75rem',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--text-muted)',
          marginBottom: 'var(--space-l)',
        }}
      >
        {notFoundPage.helpHeading}
      </h2>

      <CardGrid>
        {notFoundPage.links.map((link) => (
          <LinkCard key={link.href} href={link.href} title={link.label} text={link.hint} />
        ))}
      </CardGrid>

      <p style={{ marginTop: 'var(--space-2xl)', color: 'var(--text-muted)' }}>
        {notFoundPage.contactNote}{' '}
        <Link href="/kontakt">Kontakt</Link> oder{' '}
        <a href={`tel:${practice.phone.e164}`}>{practice.phone.display}</a>.
      </p>
    </Section>
  )
}
