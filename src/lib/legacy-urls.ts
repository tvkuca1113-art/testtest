/**
 * Einzige Quelle der Wahrheit fuer den Umgang mit Altbestands-URLs.
 *
 * Wird gleichzeitig verwendet von
 *   - next.config.ts        (301-Weiterleitungen)
 *   - src/middleware.ts     (410 Gone)
 *   - tests/legacy-urls.test.mjs
 *   - docs/07-redirect-map.md (dokumentiert denselben Datenstand)
 *
 * WICHTIG — Beweislage:
 * `evidence: 'verified'`  = URL wurde im oeffentlichen Suchindex mit Titel
 *                           nachgewiesen (siehe docs/01-audit.md).
 * `evidence: 'reported'`  = Vom Auftraggeber ausdruecklich als Demo-Inhalt
 *                           benannt, Pfad noch nicht einzeln verifiziert.
 * `evidence: 'pattern'`   = Musterhafte Alt-Struktur (WordPress/Elementor).
 *
 * Eintraege mit `evidence: 'pattern'` sind absichtlich als 301 (nicht 410)
 * angelegt: Eine Weiterleitung auf eine passende Seite ist unschaedlich, wenn
 * die alte URL nie existiert hat. Ein 410 auf eine noch benoetigte URL waere
 * schaedlich. 410 wird deshalb ausschliesslich fuer nachgewiesene oder
 * ausdruecklich benannte Demo-Inhalte gesetzt.
 */

export type Evidence = 'verified' | 'reported' | 'pattern'

export type LegacyRedirect = {
  /** Alter Pfad, mit fuehrendem Slash, ohne Domain. */
  from: string
  /** Neues Ziel. */
  to: string
  /** 301 = dauerhaft. */
  permanent: true
  evidence: Evidence
  reason: string
}

export type LegacyGone = {
  path: string
  evidence: Evidence
  reason: string
}

/**
 * Inhaltlich sinnvolle Alt-URLs: dauerhaft auf die neue Entsprechung fuehren.
 */
export const legacyRedirects: readonly LegacyRedirect[] = [
  {
    from: '/ueber-uns',
    to: '/kanzlei',
    permanent: true,
    evidence: 'verified',
    reason: 'Alte Ueber-uns-Seite; inhaltliche Entsprechung ist die Kanzleiseite.',
  },
  {
    from: '/our-people',
    to: '/kanzlei/team',
    permanent: true,
    evidence: 'verified',
    reason:
      'Englischer Demo-Slug mit deutschem Titel "Unser Team". Inhaltliche Entsprechung: Team.',
  },
  {
    from: '/unser-team',
    to: '/kanzlei/team',
    permanent: true,
    evidence: 'pattern',
    reason: 'Moegliche deutsche Variante des Team-Slugs.',
  },
  {
    from: '/kontakt-2',
    to: '/kontakt',
    permanent: true,
    evidence: 'pattern',
    reason: 'Typischer WordPress-Duplikat-Slug.',
  },
  {
    from: '/dienstleistungen',
    to: '/leistungen',
    permanent: true,
    evidence: 'pattern',
    reason: 'Alternative Bezeichnung der Leistungsuebersicht.',
  },
  {
    from: '/services',
    to: '/leistungen',
    permanent: true,
    evidence: 'pattern',
    reason: 'Englischer Template-Slug der Leistungsuebersicht.',
  },
  {
    from: '/steuerberatung',
    to: '/leistungen',
    permanent: true,
    evidence: 'pattern',
    reason: 'Allgemeiner Bestandspfad zur Leistungsuebersicht.',
  },
  {
    from: '/steuerberatung-unternehmen',
    to: '/unternehmen',
    permanent: true,
    evidence: 'pattern',
    reason: 'Unternehmensberatungsseite.',
  },
  {
    from: '/jahresabschluss',
    to: '/unternehmen/jahresabschluss-und-steuererklaerungen',
    permanent: true,
    evidence: 'reported',
    reason: 'Jahresabschluss war eine oeffentlich gelistete Leistung.',
  },
  {
    from: '/finanzbuchhaltung',
    to: '/unternehmen/finanzbuchhaltung',
    permanent: true,
    evidence: 'reported',
    reason: 'Finanzbuchhaltung war eine oeffentlich gelistete Leistung.',
  },
  {
    from: '/lohnbuchhaltung',
    to: '/unternehmen/lohnbuchhaltung',
    permanent: true,
    evidence: 'reported',
    reason: 'Lohnbuchhaltung war eine oeffentlich gelistete Leistung.',
  },
  {
    from: '/doppelbesteuerungsabkommen',
    to: '/internationales-steuerrecht/doppelbesteuerungsabkommen',
    permanent: true,
    evidence: 'reported',
    reason: 'DBA-Inhalt war oeffentlich vorhanden.',
  },
  {
    from: '/erbschaft-und-schenkungssteuer',
    to: '/privatpersonen/erbschaft-und-schenkung',
    permanent: true,
    evidence: 'reported',
    reason: 'Erbschaft-/Schenkungsteuer war oeffentlich gelistet.',
  },
  {
    from: '/erbschaftssteuer',
    to: '/privatpersonen/erbschaft-und-schenkung',
    permanent: true,
    evidence: 'pattern',
    reason: 'Schreibvariante.',
  },
  {
    from: '/steuererklaerungen',
    to: '/privatpersonen/einkommensteuer',
    permanent: true,
    evidence: 'reported',
    reason: 'Steuererklaerungen waren oeffentlich gelistet.',
  },
  {
    from: '/steueroptimierung',
    to: '/unternehmen/steuerplanung',
    permanent: true,
    evidence: 'reported',
    reason: 'Steueroptimierung/Steuerplanung war oeffentlich gelistet.',
  },
  {
    from: '/umstrukturierung',
    to: '/unternehmen/umstrukturierung-und-umwandlung',
    permanent: true,
    evidence: 'reported',
    reason: 'Umstrukturierung war oeffentlich gelistet.',
  },
  {
    from: '/compliance-und-reporting',
    to: '/internationales-steuerrecht/compliance-und-reporting',
    permanent: true,
    evidence: 'reported',
    reason: 'Compliance/Reporting war oeffentlich gelistet.',
  },
  {
    from: '/impressum-2',
    to: '/impressum',
    permanent: true,
    evidence: 'pattern',
    reason: 'WordPress-Duplikat.',
  },
  {
    from: '/datenschutzerklaerung',
    to: '/datenschutz',
    permanent: true,
    evidence: 'pattern',
    reason: 'Alter Slug der Datenschutzerklaerung.',
  },
  {
    from: '/cookie-policy',
    to: '/cookie-einstellungen',
    permanent: true,
    evidence: 'reported',
    reason: 'Englische Cookie-Policy mit fehlerhafter Kontaktangabe wird ersetzt.',
  },
  {
    from: '/cookie-richtlinie',
    to: '/cookie-einstellungen',
    permanent: true,
    evidence: 'pattern',
    reason: 'Alternative Bezeichnung.',
  },
  {
    from: '/blog',
    to: '/wissen',
    permanent: true,
    evidence: 'pattern',
    reason: 'Blog-Uebersicht wird durch den Wissensbereich ersetzt.',
  },
  {
    from: '/news',
    to: '/wissen',
    permanent: true,
    evidence: 'pattern',
    reason: 'News-Uebersicht wird durch den Wissensbereich ersetzt.',
  },
  {
    from: '/faq',
    to: '/wissen/faq',
    permanent: true,
    evidence: 'pattern',
    reason: 'FAQ liegt jetzt im Wissensbereich.',
  },
]

/**
 * Demo-Inhalte ohne inhaltliche Entsprechung: 410 Gone.
 *
 * 410 signalisiert Suchmaschinen ausdruecklich, dass die Ressource dauerhaft
 * entfernt wurde und nicht durch eine andere Seite ersetzt wird. Das ist hier
 * korrekt: Es handelt sich um Inhalte einer erfundenen Unternehmensberatung,
 * die niemals zur Kanzlei gehoerten. Eine Weiterleitung auf Kanzleiinhalte
 * waere fuer Nutzer irrefuehrend.
 */
export const legacyGone: readonly LegacyGone[] = [
  {
    path: '/careers',
    evidence: 'verified',
    reason:
      'Karriereseite einer erfundenen internationalen Beratung ("Beratung is seeking problem solvers ...").',
  },
  {
    path: '/2023/07/27/expert-manager-machine-learning-ai-engineer',
    evidence: 'verified',
    reason: 'Demo-Stellenausschreibung als Blogbeitrag (AI Engineer).',
  },
  { path: '/career', evidence: 'pattern', reason: 'Slug-Variante der Demo-Karriereseite.' },
  { path: '/karriere', evidence: 'reported', reason: 'Deutsche Variante der Demo-Karriereseite.' },
  { path: '/jobs', evidence: 'pattern', reason: 'Demo-Stellenuebersicht.' },
  { path: '/job', evidence: 'pattern', reason: 'Demo-Stellen-Archiv.' },
  { path: '/vacancies', evidence: 'pattern', reason: 'Demo-Stellenuebersicht.' },
  { path: '/analyst', evidence: 'reported', reason: 'Demo-Stellenseite Analyst.' },
  { path: '/it-support', evidence: 'reported', reason: 'Demo-Stellenseite IT Support.' },
  {
    path: '/business-performance-manager',
    evidence: 'reported',
    reason: 'Demo-Stellenseite Business Performance Manager.',
  },
  {
    path: '/financial-planning',
    evidence: 'reported',
    reason: 'Demo-Leistung Financial Planning; keine Leistung der Kanzlei.',
  },
  {
    path: '/tax-and-estate-planning',
    evidence: 'reported',
    reason: 'Demo-Leistung; nicht identisch mit der deutschen Erbschaft-/Schenkungsberatung.',
  },
  { path: '/investment-planning', evidence: 'reported', reason: 'Demo-Leistung Anlageplanung.' },
  { path: '/retirement-planning', evidence: 'reported', reason: 'Demo-Leistung Altersvorsorge.' },
  { path: '/education-planning', evidence: 'reported', reason: 'Demo-Leistung Ausbildungsplanung.' },
  {
    path: '/portfolio-management',
    evidence: 'reported',
    reason: 'Demo-Leistung Portfolioverwaltung; erlaubnispflichtige Fremdleistung.',
  },
  { path: '/asset-allocation', evidence: 'reported', reason: 'Demo-Leistung Asset Allocation.' },
  { path: '/risk-management', evidence: 'reported', reason: 'Demo-Leistung Risk Management.' },
  {
    path: '/wealth-preservation',
    evidence: 'reported',
    reason: 'Demo-Leistung Wealth Preservation.',
  },
  {
    path: '/what-we-re-thinking',
    evidence: 'reported',
    reason: 'Demo-Rubrik "WHAT WE\'RE THINKING".',
  },
  { path: '/what-were-thinking', evidence: 'reported', reason: 'Slug-Variante derselben Rubrik.' },
  {
    path: '/adapting-to-the-digital-era',
    evidence: 'reported',
    reason: 'Generischer Demo-Artikel.',
  },
  {
    path: '/category/financial-servies',
    evidence: 'reported',
    reason: 'Falsch geschriebene Demo-Taxonomie ("Financial Servies").',
  },
  {
    path: '/tag/financial-servies',
    evidence: 'reported',
    reason: 'Falsch geschriebene Demo-Taxonomie als Tag.',
  },
  {
    path: '/category/uncategorized',
    evidence: 'pattern',
    reason: 'WordPress-Standardkategorie ohne Inhalt.',
  },
  {
    path: '/elementor-hf',
    evidence: 'reported',
    reason: 'Elementor-Header/Footer-Templates als oeffentlicher Post-Type.',
  },
  {
    path: '/elementor_library',
    evidence: 'reported',
    reason: 'Elementor-Vorlagenbibliothek als oeffentlicher Post-Type.',
  },
  { path: '/team-member', evidence: 'pattern', reason: 'Demo-Custom-Post-Type des Templates.' },
  { path: '/testimonial', evidence: 'pattern', reason: 'Demo-Testimonials des Templates.' },
  { path: '/portfolio', evidence: 'pattern', reason: 'Demo-Portfolio-Post-Type.' },
]

/** Praefixe, unter denen jeder Unterpfad als entfernt gilt. */
export const legacyGonePrefixes: readonly LegacyGone[] = [
  { path: '/careers/', evidence: 'verified', reason: 'Alle Unterseiten der Demo-Karrieresektion.' },
  { path: '/jobs/', evidence: 'pattern', reason: 'Alle Demo-Stellenseiten.' },
  { path: '/job/', evidence: 'pattern', reason: 'Alle Demo-Stellenseiten.' },
  {
    path: '/elementor_library/',
    evidence: 'reported',
    reason: 'Alle Elementor-Vorlagen.',
  },
  { path: '/elementor-hf/', evidence: 'reported', reason: 'Alle Elementor-Header/Footer.' },
  { path: '/team-member/', evidence: 'pattern', reason: 'Alle Demo-Team-Eintraege.' },
  { path: '/testimonial/', evidence: 'pattern', reason: 'Alle Demo-Testimonials.' },
]

/** Normalisiert einen Pfad: ohne Query, ohne abschliessenden Slash, klein. */
export function normalizePath(pathname: string): string {
  const withoutTrailing = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return withoutTrailing.toLowerCase()
}

/**
 * Sucht die passende Weiterleitung. Vergleicht normalisiert, damit
 * `/ueber-uns`, `/ueber-uns/` und `/Ueber-Uns` gleich behandelt werden.
 */
export function findRedirect(pathname: string): LegacyRedirect | null {
  const path = normalizePath(pathname)
  if (path === '/') return null
  return legacyRedirects.find((entry) => normalizePath(entry.from) === path) ?? null
}

export function isGone(pathname: string): LegacyGone | null {
  const path = normalizePath(pathname)
  const exact = legacyGone.find((entry) => normalizePath(entry.path) === path)
  if (exact) return exact
  const prefixed = legacyGonePrefixes.find((entry) => path.startsWith(normalizePath(entry.path) + '/'))
  return prefixed ?? null
}
