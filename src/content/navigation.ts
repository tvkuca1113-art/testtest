import { confirmations } from './site'

export type NavLink = {
  label: string
  href: string
  /** Kurzbeschreibung im Mega-Menü. */
  hint?: string
  /** Wird nur angezeigt, wenn diese Freigabe erteilt ist. */
  requires?: keyof typeof confirmations
}

export type NavGroup = {
  label: string
  href: string
  /** Einleitender Satz in der Mega-Menü-Spalte. */
  intro?: string
  children?: NavLink[]
  requires?: keyof typeof confirmations
}

/**
 * Hauptnavigation. Die Reihenfolge folgt der Nutzerlogik
 * (Was brauche ich? → Wer sind Sie? → Wie arbeiten Sie? → Kontakt),
 * nicht der internen Kanzleistruktur.
 */
export const mainNav: NavGroup[] = [
  {
    label: 'Leistungen',
    href: '/leistungen',
    intro: 'Alle Beratungsfelder im Überblick — sortiert nach Ihrer Situation.',
    children: [
      {
        label: 'Alle Leistungen',
        href: '/leistungen',
        hint: 'Vollständige Übersicht mit Einordnung',
      },
      {
        label: 'Digitale Zusammenarbeit',
        href: '/digitale-zusammenarbeit',
        hint: 'Unterlagen, Abstimmung, Auswertungen',
      },
    ],
  },
  {
    label: 'Unternehmen',
    href: '/unternehmen',
    intro: 'Laufende Betreuung und unternehmerische Entscheidungen.',
    children: [
      {
        label: 'Laufende Steuerberatung',
        href: '/unternehmen/laufende-steuerberatung',
        hint: 'Feste Ansprechpartnerin, verlässliche Fristen',
      },
      {
        label: 'Finanzbuchhaltung',
        href: '/unternehmen/finanzbuchhaltung',
        hint: 'Belege, Umsatzsteuer, monatliche Auswertungen',
      },
      {
        label: 'Lohnbuchhaltung',
        href: '/unternehmen/lohnbuchhaltung',
        hint: 'Abrechnung, Meldungen, Bescheinigungen',
      },
      {
        label: 'Jahresabschluss und Steuererklärungen',
        href: '/unternehmen/jahresabschluss-und-steuererklaerungen',
        hint: 'Abschluss, Erklärungen, Bescheidprüfung',
      },
      {
        label: 'Betriebswirtschaftliche Beratung',
        href: '/unternehmen/betriebswirtschaftliche-beratung',
        hint: 'Zahlen lesen, Liquidität planen',
      },
      {
        label: 'Steuerplanung',
        href: '/unternehmen/steuerplanung',
        hint: 'Folgen vor der Entscheidung prüfen',
      },
      {
        label: 'Umstrukturierung und Umwandlung',
        href: '/unternehmen/umstrukturierung-und-umwandlung',
        hint: 'Rechtsform, Übertragung, Beteiligungen',
      },
    ],
  },
  {
    label: 'Privat',
    href: '/privatpersonen',
    intro: 'Persönliche Steuerfragen sachlich geordnet.',
    children: [
      {
        label: 'Einkommensteuer',
        href: '/privatpersonen/einkommensteuer',
        hint: 'Erklärung, Belege, Bescheidprüfung',
      },
      {
        label: 'Internationaler Sachverhalt',
        href: '/privatpersonen/internationaler-sachverhalt',
        hint: 'Wohnsitz, Auslandseinkünfte, Zuzug und Wegzug',
      },
      {
        label: 'Erbschaft und Schenkung',
        href: '/privatpersonen/erbschaft-und-schenkung',
        hint: 'Fristen, Freibeträge, Bewertung',
      },
      {
        label: 'Vermögensübertragung',
        href: '/privatpersonen/vermoegensuebertragung',
        hint: 'Übertragung zu Lebzeiten vorbereiten',
      },
    ],
  },
  {
    label: 'International',
    href: '/internationales-steuerrecht',
    intro: 'Wenn mehrere Staaten beteiligt sind.',
    children: [
      {
        label: 'Grenzüberschreitende Sachverhalte',
        href: '/internationales-steuerrecht/grenzueberschreitende-sachverhalte',
        hint: 'Ausgangslage sauber feststellen',
      },
      {
        label: 'Doppelbesteuerungsabkommen',
        href: '/internationales-steuerrecht/doppelbesteuerungsabkommen',
        hint: 'Zuordnung von Besteuerungsrechten',
      },
      {
        label: 'Compliance und Reporting',
        href: '/internationales-steuerrecht/compliance-und-reporting',
        hint: 'Melde- und Dokumentationspflichten',
      },
      {
        label: 'International mobile Personen',
        href: '/internationales-steuerrecht/international-mobile-personen',
        hint: 'Entsendung, Zuzug, Wegzug',
      },
      {
        label: 'Unternehmen mit Auslandsbezug',
        href: '/internationales-steuerrecht/unternehmen-mit-auslandsbezug',
        hint: 'Betriebsstätte, Leistungen, Verrechnung',
      },
    ],
  },
  {
    label: 'Kanzlei',
    href: '/kanzlei',
    intro: 'Wer berät, wie gearbeitet wird, was gilt.',
    children: [
      { label: 'Jasmina Hodzic', href: '/kanzlei/jasmina-hodzic', hint: 'Qualifikation und Weg' },
      { label: 'Team', href: '/kanzlei/team', hint: 'Wer die Mandate begleitet' },
      {
        label: 'Werte und Arbeitsweise',
        href: '/kanzlei/werte-und-arbeitsweise',
        hint: 'Woran Sie uns messen können',
      },
      {
        label: 'Kooperationspartner',
        href: '/kanzlei/kooperationspartner',
        hint: 'Klare Abgrenzung der Zuständigkeiten',
      },
    ],
  },
  {
    label: 'Wissen',
    href: '/wissen',
    intro: 'Was sich ändert — und was es konkret bedeutet.',
    children: [
      { label: 'Steuerklar', href: '/wissen/steuerklar', hint: 'Ein Thema, verständlich erklärt' },
      {
        label: 'Porezna kafa',
        href: '/wissen/porezna-kafa',
        hint: 'Bildungsformat auf BHS',
        requires: 'poreznaKafa',
      },
      {
        label: 'Fristen und Änderungen',
        href: '/wissen/fristen-und-aenderungen',
        hint: 'Termine im Blick behalten',
      },
      { label: 'Häufige Fragen', href: '/wissen/faq', hint: 'Vor der ersten Anfrage' },
    ],
  },
  {
    label: 'Kontakt',
    href: '/kontakt',
  },
]

/**
 * Gründungsberatung ist als eigener Navigationspunkt vorgesehen, erscheint
 * aber erst nach Bestätigung, dass es sich um eine formale Leistung handelt.
 */
export const conditionalNav: NavGroup[] = [
  {
    label: 'Unternehmen gründen',
    href: '/unternehmen-gruenden',
    requires: 'companyFormationService',
  },
]

export const footerNav = {
  leistungen: {
    heading: 'Beratung',
    links: [
      { label: 'Für Unternehmen', href: '/unternehmen' },
      { label: 'Für Privatpersonen', href: '/privatpersonen' },
      { label: 'Internationales Steuerrecht', href: '/internationales-steuerrecht' },
      { label: 'Alle Leistungen', href: '/leistungen' },
      {
        label: 'Unternehmen gründen',
        href: '/unternehmen-gruenden',
        requires: 'companyFormationService' as const,
      },
    ],
  },
  kanzlei: {
    heading: 'Kanzlei',
    links: [
      { label: 'Jasmina Hodzic', href: '/kanzlei/jasmina-hodzic' },
      { label: 'Werte und Arbeitsweise', href: '/kanzlei/werte-und-arbeitsweise' },
      { label: 'Digitale Zusammenarbeit', href: '/digitale-zusammenarbeit' },
      { label: 'Team', href: '/kanzlei/team' },
    ],
  },
  wissen: {
    heading: 'Wissen',
    links: [
      { label: 'Steuerklar', href: '/wissen/steuerklar' },
      { label: 'Fristen und Änderungen', href: '/wissen/fristen-und-aenderungen' },
      { label: 'Häufige Fragen', href: '/wissen/faq' },
      {
        label: 'Porezna kafa',
        href: '/wissen/porezna-kafa',
        requires: 'poreznaKafa' as const,
      },
    ],
  },
  rechtliches: {
    heading: 'Rechtliches',
    links: [
      { label: 'Impressum', href: '/impressum' },
      { label: 'Datenschutz', href: '/datenschutz' },
      { label: 'Cookie-Einstellungen', href: '/cookie-einstellungen' },
      { label: 'Barrierefreiheit', href: '/barrierefreiheit' },
    ],
  },
} as const

/** Filtert Navigationseinträge, deren Freigabe noch fehlt. */
export function visibleChildren(children: NavLink[] | undefined): NavLink[] {
  if (!children) return []
  return children.filter((child) => (child.requires ? confirmations[child.requires] : true))
}

export function visibleNav(): NavGroup[] {
  const extra = conditionalNav.filter((item) => (item.requires ? confirmations[item.requires] : true))
  const nav = mainNav.map((group) => ({
    ...group,
    children: group.children ? visibleChildren(group.children) : undefined,
  }))
  if (extra.length === 0) return nav
  // Gründungsberatung wird nach "Privat" eingeordnet.
  const index = nav.findIndex((group) => group.href === '/privatpersonen')
  const at = index === -1 ? nav.length : index + 1
  return [...nav.slice(0, at), ...extra, ...nav.slice(at)]
}
