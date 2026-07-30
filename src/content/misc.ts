export const leistungenPage = {
  eyebrow: 'Leistungen',
  h1: 'Alle Beratungsfelder.\nSortiert nach Ihrer Situation.',
  lead: 'Die Übersicht folgt nicht der internen Aufteilung der Kanzlei, sondern der Frage, in welcher Lage Sie sich befinden. Innerhalb jedes Bereichs stehen die Leistungen in der Reihenfolge, in der sie im Mandat meist gebraucht werden.',
  groups: [
    {
      hub: 'unternehmen' as const,
      title: 'Für Unternehmen und Selbständige',
      text: 'Laufende Pflichten, Abschlüsse und die steuerliche Begleitung unternehmerischer Entscheidungen.',
    },
    {
      hub: 'privatpersonen' as const,
      title: 'Für Privatpersonen',
      text: 'Persönliche Steuerfragen, Auslandsbezug und die Übertragung von Vermögen.',
    },
    {
      hub: 'internationales-steuerrecht' as const,
      title: 'Internationales Steuerrecht',
      text: 'Sachverhalte, an denen mehrere Staaten beteiligt sind.',
    },
  ],
  standaloneHeading: 'Übergreifend',
  closing: {
    heading: 'Nicht sicher, was zu Ihrer Frage gehört?',
    body: 'Das ist keine Voraussetzung für eine Anfrage. Beschreiben Sie die Situation — die Zuordnung ist Aufgabe der Kanzlei.',
    cta: { label: 'Anliegen schildern', href: '/kontakt' },
  },
  seo: {
    intent:
      'Suchende wollen den Leistungsumfang der Kanzlei vollständig überblicken und die für sie passende Seite finden.',
    focus: 'Leistungen Steuerberatung München',
    supporting: [
      'Steuerberater Leistungen Überblick München',
      'Steuerkanzlei Leistungsspektrum München',
    ],
    title: 'Leistungen im Überblick | Kanzlei Jasmina Hodzic, München',
    description:
      'Steuerberatung für Unternehmen und Privatpersonen, internationales Steuerrecht, Erbschaft und Schenkung, Umstrukturierung und digitale Zusammenarbeit.',
    index: true,
  },
} as const

export const notFoundPage = {
  eyebrow: '404 — Seite nicht gefunden',
  h1: 'Diese Seite gibt es nicht mehr\noder hat eine neue Adresse.',
  lead: 'Beim Neuaufbau dieser Website wurden Inhalte einer Vorlage entfernt, die nicht zur Kanzlei gehörten. Alte Links können daher ins Leere führen.',
  helpHeading: 'Diese Wege führen weiter',
  links: [
    { label: 'Startseite', href: '/', hint: 'Überblick und Einstieg nach Situation' },
    { label: 'Leistungen', href: '/leistungen', hint: 'Alle Beratungsfelder' },
    { label: 'Für Unternehmen', href: '/unternehmen', hint: 'Laufende Betreuung und Abschlüsse' },
    { label: 'Für Privatpersonen', href: '/privatpersonen', hint: 'Private Steuerfragen' },
    {
      label: 'Internationales Steuerrecht',
      href: '/internationales-steuerrecht',
      hint: 'Grenzüberschreitende Sachverhalte',
    },
    { label: 'Kontakt', href: '/kontakt', hint: 'Anfrage, Rückruf, Anfahrt' },
  ],
  contactNote: 'Wenn Sie über einen Link hierher gelangt sind, freuen wir uns über einen Hinweis.',
} as const

export const errorPage = {
  eyebrow: 'Technischer Fehler',
  h1: 'Diese Seite konnte nicht geladen werden.',
  lead: 'Es liegt ein technischer Fehler vor. Ihre Angaben wurden nicht übermittelt.',
  retryLabel: 'Erneut versuchen',
  homeLabel: 'Zur Startseite',
  contactNote:
    'Wenn der Fehler bestehen bleibt, erreichen Sie die Kanzlei telefonisch. Bitte senden Sie keine Unterlagen per E-Mail.',
} as const

export const loadingLabel = 'Inhalt wird geladen …'

export const globalStrings = {
  skipLink: 'Zum Hauptinhalt springen',
  menuOpen: 'Menü öffnen',
  menuClose: 'Menü schließen',
  menuLabel: 'Hauptnavigation',
  breadcrumbLabel: 'Sie befinden sich hier',
  footerNavLabel: 'Weitere Seiten',
  mobileCta: 'Anfrage senden',
  headerCta: 'Erstgespräch anfragen',
  currentPage: 'Aktuelle Seite',
  externalLink: 'Öffnet in einem neuen Tab',
  relatedHeading: 'Verwandte Themen',
  onThisPage: 'Auf dieser Seite',
  reviewMarker: 'BESTÄTIGEN',
  reviewMarkerExplain:
    'Diese Aussage ist noch nicht bestätigt und wird in der Produktionsansicht nicht ausgeliefert.',
  legalDisclaimerShort:
    'Die Inhalte dieser Website dienen der allgemeinen Information und stellen keine steuerliche Beratung im Einzelfall dar.',
  lastReviewed: 'Letzte fachliche Prüfung',
  author: 'Autorin',
  affectedHeading: 'Wer ist betroffen',
  relevanceHeading: 'Warum das zählt',
  checksHeading: 'Was geprüft werden sollte',
  situationHeading: 'Kurz zur Situation',
  whatDoesItMean: 'Was bedeutet das für Sie?',
} as const
