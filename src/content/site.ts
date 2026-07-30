/**
 * Stammdaten und Freigabestatus der Kanzlei.
 *
 * REGEL: In dieser Datei stehen ausschliesslich Angaben, die aus den vom
 * Auftraggeber benannten Quellen belegt sind. Nichts wird ergaenzt, geschaetzt
 * oder aus Branchenueblichkeit abgeleitet.
 *
 * Alles, was noch bestaetigt werden muss, steht in `confirmations` auf `false`
 * und wird dadurch nicht ausgeliefert. Siehe docs/08-bestaetigen-checklist.md.
 */

export const practice = {
  legalName: 'Jasmina Hodzic Steuerkanzlei',
  displayName: 'Kanzlei Jasmina Hodzic',
  logoLine1: 'Kanzlei',
  logoLine2: 'Jasmina Hodzic',
  descriptor: 'Steuerberatung · München',
  personName: 'Jasmina Hodzic',
  /** Berufsbezeichnung und akademische Grade — durch die Website belegt. */
  credentials: ['Steuerberaterin', 'Wirtschaftsjuristin', 'LL.M.', 'M.A. Taxation'],
  credentialLine: 'Steuerberaterin · Wirtschaftsjuristin · LL.M. · M.A. Taxation',

  address: {
    street: 'Mühlthaler Str. 91c',
    postalCode: '81475',
    city: 'München',
    country: 'DE',
    countryName: 'Deutschland',
    region: 'Bayern',
  },

  phone: {
    display: '+49 (0) 89 541 990 940',
    /**
     * E.164 für tel:-Links und JSON-LD: Landesvorwahl, Ortsnetzkennzahl ohne
     * führende Null, dann die Rufnummer. Muss ziffernidentisch zur Anzeige
     * sein — geprüft in tests/content-integrity.test.mjs.
     */
    e164: '+4989541990940',
  },

  email: {
    /** Allgemein und für Unternehmen. */
    general: 'info@steuerberaterin-hodzic.de',
    /** Für private Einkommensteuer, öffentlich auf Social Media verwendet. */
    privateIncomeTax: 'einkommensteuer@steuerberaterin-hodzic.de',
  },

  openingHours: [
    { days: 'Montag–Donnerstag', time: '09:00–16:00 Uhr' },
    { days: 'Freitag', time: '09:00–13:00 Uhr' },
  ],
  openingHoursNote: 'Termine nach Vereinbarung',

  /** Maschinenlesbar für JSON-LD (schema.org openingHoursSpecification). */
  openingHoursSpec: [
    { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '09:00', closes: '16:00' },
    { days: ['Friday'], opens: '09:00', closes: '13:00' },
  ],

  social: {
    facebook: 'https://www.facebook.com/SteuerberaterinJasminaHodzic/',
    instagram: 'https://www.instagram.com/steuerberaterinjasmina/',
  },
} as const

/**
 * Freigabestatus aller Aussagen, die nicht aus den Quellen belegt sind.
 *
 * `false` bedeutet: Die Aussage wird nicht gerendert. Es gibt keinen Platzhalter
 * und keine abgeschwächte Formulierung — die Aussage fehlt vollständig, bis sie
 * bestätigt ist.
 *
 * Auf einer Staging-Umgebung kann `NEXT_PUBLIC_SHOW_REVIEW_MARKERS=true`
 * gesetzt werden. Dann erscheint an jeder betroffenen Stelle ein sichtbarer
 * [BESTÄTIGEN]-Hinweis mit dem Wortlaut, der nach Freigabe erscheinen würde.
 */
export const confirmations = {
  /** Beratungssprachen inklusive BHS. */
  languagesBhs: false,
  /** Beratung auf Englisch. */
  languageEnglish: false,
  /** BHS-Landingpage veröffentlichen und indexieren. */
  bhsPagePublished: false,
  /** Format „Porezna kafa“ (Name und Sprache). */
  poreznaKafa: false,
  /** Nimmt die Kanzlei aktuell neue Mandate an? */
  acceptingNewMandates: false,
  /** Werden private Einkommensteuermandate angenommen? */
  privateIncomeTaxMandates: false,
  /** Ist Gründungsberatung eine formale Leistung? */
  companyFormationService: false,
  /** Beratung bundesweit? */
  nationwideAdvice: false,
  /** Kostenlose Online-Beratung am Mittwoch. */
  wednesdayFreeConsultation: false,
  /** Ist das Erstgespräch kostenfrei oder abrechenbar? */
  initialConsultationPricing: false,
  /** Zugesagte Reaktionszeit. */
  responseTime: false,
  /** „10+ Jahre Erfahrung“. */
  yearsOfExperience: false,
  /** „200+ Mandanten“. */
  clientCount: false,
  /** „7+ Experten“. */
  expertCount: false,
  /** Anzahl und Rolle der Teammitglieder. */
  teamMembers: false,
  /** Bewertungen: Plattform, Punktzahl, Freigabe. */
  reviews: false,
  /** Kooperationspartner. */
  cooperationPartners: false,
  /** Namen von Portalen und Software. */
  technologyNames: false,
  /** DATEV-Status und genutzte Produkte. */
  datev: false,
  /** Professionelle Fotografie inkl. Nutzungsrechten. */
  photography: false,
  /** Mitgliedschaft/zuständige Kammer im Impressum bestätigt. */
  chamber: false,
  /** Berufshaftpflichtversicherung (Angabe im Impressum). */
  professionalIndemnity: false,
  /** Umsatzsteuer-Identifikationsnummer. */
  vatId: false,
  /** Hosting-Anbieter und Auftragsverarbeitungsvertrag. */
  hosting: false,
} as const

export type ConfirmationKey = keyof typeof confirmations

export function isConfirmed(key: ConfirmationKey): boolean {
  return confirmations[key]
}

/**
 * Werden Freigabe-Marker angezeigt? Nur für Staging/Abnahme.
 */
export function showReviewMarkers(): boolean {
  return process.env.NEXT_PUBLIC_SHOW_REVIEW_MARKERS === 'true'
}

/**
 * Kanonische Basis-URL. Ohne Slash am Ende.
 */
export function siteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://steuerberaterin-hodzic.de'
  return raw.replace(/\/+$/, '')
}

export function absoluteUrl(path: string): string {
  const clean = path.startsWith('/') ? path : `/${path}`
  return `${siteUrl()}${clean === '/' ? '' : clean}`
}

/**
 * Hinweise aus dem Audit, die dauerhaft im Code dokumentiert bleiben sollen,
 * weil sie leicht wieder falsch gemacht werden.
 */
export const auditNotes = {
  appenzellerStrasse:
    'Appenzeller Str. 106, 81475 München gehört nach öffentlicher Quellenlage zur ' +
    'Beratungsstelle eines Lohnsteuerhilfevereins (jh-lohnsteuerhilfeverein.de) und ' +
    'nicht zur Steuerkanzlei. Diese Adresse darf auf dieser Website nicht als ' +
    'Kanzleianschrift erscheinen. Beide Tätigkeiten sind rechtlich zu trennen.',
  cookiePolicyContact:
    'Die frühere Cookie-Policy enthielt die unbrauchbare Kontaktangabe ' +
    '"becirovic.edvin@ex.com gmail.com". Sie ist entfernt und darf nicht ' +
    'zurückkehren.',
  counters:
    'Die Zähler „10+ Jahre“, „7+ Experten“ und „200+ Mandanten“ waren indexiert, ' +
    'sind aber unbelegt. Sie werden erst nach schriftlicher Bestätigung und ' +
    'Definition ihrer Bedeutung wieder veröffentlicht.',
} as const
