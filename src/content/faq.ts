import type { ConfirmationKey } from './site'

export type FaqEntry = {
  q: string
  a: string
  /** Antwort erscheint erst nach dieser Bestätigung. */
  requires?: ConfirmationKey
  /** Auf der Startseite gezeigt. */
  featured?: boolean
}

/**
 * Häufige Fragen.
 *
 * Grundsatz: Antworten beschreiben Abläufe und Rahmenbedingungen. Sie sind
 * keine steuerliche Beratung im Einzelfall und ersetzen keine solche.
 */
export const faq: FaqEntry[] = [
  {
    q: 'Wie läuft eine erste Anfrage ab?',
    a: 'Sie schildern über das Kontaktformular oder telefonisch kurz Ihr Anliegen — Art des Sachverhalts, Rechtsform oder private Situation, Zeitrahmen. Anschließend wird geklärt, welche Beratung benötigt wird und ob die Kanzlei dafür die passende Ansprechpartnerin ist. Erst danach werden Unterlagen angefordert, und zwar über einen geschützten Weg.',
    featured: true,
  },
  {
    q: 'Welche Unterlagen werden am Anfang benötigt?',
    a: 'Für die erste Einschätzung meist keine. Es genügt eine Beschreibung des Sachverhalts. Welche Unterlagen später gebraucht werden, hängt vom Auftrag ab und wird konkret benannt — bei Unternehmen etwa Vorjahresabschluss und Bescheide, bei privaten Erklärungen die Nachweise des betreffenden Jahres.',
    featured: true,
  },
  {
    q: 'Beraten Sie Unternehmen und Privatpersonen?',
    a: 'Ja. Die Beratung richtet sich an Unternehmen, Selbständige und Privatpersonen. Die Schwerpunkte der Kanzlei liegen bei der Betreuung von Unternehmen, im internationalen Steuerrecht sowie bei Erbschaft- und Schenkungsteuer.',
    featured: true,
  },
  {
    q: 'Ist eine vollständig digitale Zusammenarbeit möglich?',
    a: 'Unterlagen können digital übermittelt werden, Besprechungen sind telefonisch oder als Videotermin möglich, und die laufende Abstimmung erfolgt auf einem festgelegten Weg. Ob im Einzelfall ein persönlicher Termin sinnvoller ist, wird gemeinsam entschieden.',
    featured: true,
  },
  {
    q: 'Wie funktioniert der Wechsel des Steuerberaters?',
    a: 'Ein Wechsel ist üblich und organisatorisch geregelt. Nach Mandatserteilung und Vollmacht werden Unterlagen und Buchhaltungsdaten bei der bisherigen Kanzlei angefordert. Häufig ist der Beginn eines Wirtschaftsjahres oder der Zeitpunkt nach Abgabe eines Abschlusses günstig — grundsätzlich ist ein Wechsel aber jederzeit möglich. Vorherige Kanzleien sind zur Herausgabe der Mandantenunterlagen verpflichtet; zurückbehalten werden dürfen unter Umständen eigene Arbeitsergebnisse bei offenen Honoraren.',
    featured: true,
  },
  {
    q: 'Wie werden die Kosten berechnet?',
    a: 'Die Vergütung von Steuerberaterinnen und Steuerberatern richtet sich nach der Steuerberatervergütungsverordnung (StBVV). Sie sieht je nach Leistung Wertgebühren, Zeitgebühren oder Betragsrahmengebühren vor; für bestimmte Leistungen sind Pauschalvereinbarungen möglich. Welche Grundlage für Ihr Mandat gilt, wird vor Beginn schriftlich vereinbart. Pauschale Preisangaben auf einer Website wären für die tatsächliche Abrechnung nicht belastbar.',
    featured: true,
  },
  {
    q: 'Beraten Sie bei internationalen Sachverhalten?',
    a: 'Ja, das ist ein Schwerpunkt der Kanzlei. Dazu gehören die Feststellung der Steuerpflicht und Ansässigkeit, die Anwendung von Doppelbesteuerungsabkommen, Melde- und Dokumentationspflichten sowie Fragen bei Zuzug, Wegzug und Tätigkeit in mehreren Staaten. Die Beratung bezieht sich auf das deutsche Recht und die anwendbaren Abkommen; für die Beurteilung nach ausländischem Recht wird mit einer Beratung im jeweiligen Staat zusammengearbeitet.',
  },
  {
    q: 'Unterstützen Sie bei Erbschaften und Schenkungen?',
    a: 'Ja. Dazu gehören Anzeige- und Erklärungspflichten, die Bewertung des Vermögens, die Prüfung von Freibeträgen und Begünstigungen sowie die Vorbereitung von Übertragungen zu Lebzeiten. Die vertragliche und erbrechtliche Gestaltung selbst erfolgt durch Notariat und Rechtsanwaltschaft.',
  },
  {
    q: 'Kann ich vertrauliche Unterlagen über das Kontaktformular senden?',
    a: 'Nein. Bitte übermitteln Sie über das Formular keine Steuerbescheide, Steuer-Identifikationsnummern, Lohn- oder Nachlassunterlagen. Das Formular ist für die erste Beschreibung Ihres Anliegens gedacht. Nach der ersten Abstimmung erhalten Sie Hinweise zu einem geschützten Übermittlungsweg. Auch Messenger-Dienste sind für Unterlagen nicht geeignet.',
    featured: true,
  },
  {
    q: 'Welche Sprachen werden angeboten?',
    a: 'Die Beratung ist auf Deutsch sowie auf Bosnisch/Kroatisch/Serbisch möglich.',
    requires: 'languagesBhs',
  },
  {
    q: 'Beraten Sie Mandanten außerhalb Münchens?',
    a: 'Ja. Die Zusammenarbeit ist unabhängig vom Ort möglich, weil Unterlagen digital übermittelt und Termine telefonisch oder per Video wahrgenommen werden können.',
    requires: 'nationwideAdvice',
  },
  {
    q: 'Nehmen Sie aktuell neue Mandate an?',
    a: 'Ja. Ob ein Mandat übernommen werden kann, hängt vom Sachverhalt und von der verfügbaren Kapazität ab und wird nach der ersten Anfrage geklärt.',
    requires: 'acceptingNewMandates',
  },
  {
    q: 'Werden private Einkommensteuermandate übernommen?',
    a: 'Ja, private Einkommensteuermandate werden übernommen.',
    requires: 'privateIncomeTaxMandates',
  },
  {
    q: 'Ist das Erstgespräch kostenfrei?',
    a: 'Die Konditionen des Erstgesprächs werden vor dem Termin mitgeteilt.',
    requires: 'initialConsultationPricing',
  },
  {
    q: 'Wie schnell erhalte ich eine Antwort?',
    a: 'Eine übliche Bearbeitungszeit für erste Anfragen wird nach Bestätigung an dieser Stelle genannt.',
    requires: 'responseTime',
  },
]

export const faqPage = {
  eyebrow: 'Häufige Fragen',
  h1: 'Was Mandanten vor der ersten Anfrage wissen möchten.',
  lead: 'Die Antworten beschreiben Abläufe und Rahmenbedingungen der Zusammenarbeit. Sie sind keine steuerliche Beratung für Ihren Einzelfall.',
  disclaimer:
    'Die Angaben geben den Stand zum Zeitpunkt der letzten Aktualisierung wieder und beziehen sich auf allgemeine Zusammenhänge. Eine Beurteilung Ihres Sachverhalts ist nur auf Grundlage der konkreten Umstände möglich.',
  seo: {
    intent:
      'Interessent möchte vor der Kontaktaufnahme wissen, wie Ablauf, Kosten, Unterlagen, Wechsel und Vertraulichkeit geregelt sind.',
    focus: 'Steuerberater München häufige Fragen',
    supporting: [
      'Steuerberaterwechsel Ablauf',
      'Steuerberater Kosten StBVV',
      'Unterlagen Steuerberater sicher senden',
    ],
    title: 'Häufige Fragen zur Zusammenarbeit | Kanzlei Jasmina Hodzic',
    description:
      'Ablauf der ersten Anfrage, benötigte Unterlagen, Kosten nach StBVV, Steuerberaterwechsel und Umgang mit vertraulichen Daten.',
    index: true,
  },
} as const

/** Nur bestätigte Fragen ausliefern. */
export function publishedFaq(entries: FaqEntry[] = faq) {
  return entries
}

export const homeFaqSection = {
  eyebrow: 'Häufige Fragen',
  h2: 'Was Mandanten vor der ersten Anfrage wissen möchten.',
  cta: { label: 'Alle Fragen ansehen', href: '/wissen/faq' },
} as const
