import type { Metadata } from 'next'
import { Breadcrumbs } from '@/components/ui/Breadcrumbs'
import { LinkButton } from '@/components/ui/Button'
import { CheckList, EmptyState, Note } from '@/components/ui/Card'
import { Section, SectionFooter, SectionHeading } from '@/components/ui/Section'
import { teamPage } from '@/content/kanzlei'
import { isConfirmed } from '@/content/site'
import { buildMetadata } from '@/lib/seo'

export const metadata: Metadata = buildMetadata(teamPage.seo, '/kanzlei/team')

/**
 * Teamseite.
 *
 * Solange Anzahl und Rollen nicht bestätigt sind, wird kein Team dargestellt —
 * auch keine Platzhalterprofile. Stattdessen wird sachlich erklärt, wer die
 * fachliche Verantwortung trägt und wie abgegrenzt wird. Das ist belastbarer
 * als eine geschätzte Teamgröße.
 */
export default function Page() {
  const confirmed = isConfirmed('teamMembers')

  return (
    <>
      <Breadcrumbs
        trail={[
          { label: 'Startseite', href: '/' },
          { label: 'Kanzlei', href: '/kanzlei' },
          { label: 'Team', href: '/kanzlei/team' },
        ]}
      />

      <Section surface="paper" labelledBy="team-titel" tight>
        <SectionHeading
          id="team-titel"
          eyebrow={teamPage.eyebrow}
          title={teamPage.h1.split('\n')}
          intro={teamPage.lead}
          level={1}
        />

        {confirmed ? (
          <Note title="Teamprofile">
            Die bestätigten Profile werden hier ausgegeben. Pflege über{' '}
            <code>src/content/kanzlei.ts</code>.
          </Note>
        ) : (
          <>
            <EmptyState heading={teamPage.pendingHeading} body={teamPage.pendingBody[0] as string} />
            <div className="prose" style={{ marginTop: 'var(--space-l)' }}>
              <p>{teamPage.pendingBody[1]}</p>
            </div>
          </>
        )}
      </Section>

      <Section surface="linen" labelledBy="abgrenzung-titel">
        <SectionHeading
          id="abgrenzung-titel"
          title={teamPage.distinctionHeading}
          intro={teamPage.distinctionIntro}
        />
        <CheckList items={teamPage.distinction} />
        <div style={{ marginTop: 'var(--space-xl)' }}>
          <Note>{teamPage.distinctionNote}</Note>
        </div>
        <SectionFooter>
          <LinkButton href={teamPage.cta.href} variant="secondary">
            {teamPage.cta.label}
          </LinkButton>
        </SectionFooter>
      </Section>
    </>
  )
}
