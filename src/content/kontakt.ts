import { confirmations } from './site'

export type Anliegen = {
  value: string
  label: string
  /** Hinweis, der nach Auswahl erscheint. */
  hint?: string
  requires?: keyof typeof confirmations
}

/**
 * Der Kontakteinstieg beginnt mit der Art des Anliegens und nicht mit einem
 * leeren Textfeld. Das erleichtert die Zuordnung und macht die Rückfrage
 * kürzer.
 */
export const anliegen: Anliegen[] = [
  {
    value: 'unternehmen',
    label: 'Unternehmen',
    hint: 'Nennen Sie bitte Rechtsform und Größenordnung sowie den gewünschten Umfang.',
  },
  {
    value: 'selbstaendig',
    label: 'Selbständig',
    hint: 'Hilfreich sind Art der Tätigkeit und ob es um die laufende Betreuung oder eine einzelne Frage geht.',
  },
  {
    value: 'privatperson',
    label: 'Privatperson',
    hint: 'Nennen Sie bitte das betroffene Steuerjahr und was sich in diesem Jahr verändert hat.',
  },
  {
    value: 'international',
    label: 'Internationaler Sachverhalt',
    hint: 'Hilfreich sind die beteiligten Staaten, Ihr Wohnsitz und die Art der Einkünfte.',
  },
  {
    value: 'erbschaft-schenkung',
    label: 'Erbschaft oder Schenkung',
    hint: 'Hilfreich sind das Verwandtschaftsverhältnis, die Art des Vermögens und ob ein Erbfall eingetreten ist.',
  },
  {
    value: 'umstrukturierung',
    label: 'Umstrukturierung',
    hint: 'Bitte beschreiben Sie das Vorhaben und den geplanten Zeitpunkt.',
  },
  {
    value: 'gruendung',
    label: 'Unternehmensgründung',
    hint: 'Hilfreich sind die geplante Tätigkeit und der Zeitpunkt.',
    requires: 'companyFormationService',
  },
  {
    value: 'wechsel',
    label: 'Wechsel des Steuerberaters',
    hint: 'Hilfreich ist, ab welchem Zeitraum gewechselt werden soll und welche Leistungen bisher erbracht wurden.',
  },
  { value: 'rueckruf', label: 'Rückruf', hint: 'Nennen Sie bitte, wann Sie am besten erreichbar sind.' },
  { value: 'sonstiges', label: 'Sonstiges' },
]

export function publishedAnliegen(): Anliegen[] {
  return anliegen.filter((item) => (item.requires ? confirmations[item.requires] : true))
}

export const kontaktWege = [
  { value: 'email', label: 'E-Mail' },
  { value: 'telefon', label: 'Telefon' },
  { value: 'video', label: 'Videotermin' },
] as const

export const sprachen = [
  { value: 'deutsch', label: 'Deutsch' },
  { value: 'bhs', label: 'Bosnisch/Kroatisch/Serbisch', requires: 'languagesBhs' as const },
  { value: 'englisch', label: 'Englisch', requires: 'languageEnglish' as const },
]

export function publishedSprachen() {
  return sprachen.filter((item) => ('requires' in item && item.requires ? confirmations[item.requires] : true))
}

export const kontaktPage = {
  eyebrow: 'Kontakt',
  h1: 'Lassen Sie uns zuerst klären, worum es bei Ihnen geht.',
  lead: 'Schildern Sie Ihr Anliegen in wenigen Sätzen. Auf dieser Grundlage kann die Kanzlei prüfen, ob und in welcher Form eine Zusammenarbeit sinnvoll ist.',
  formHeading: 'Worum geht es bei Ihrer Anfrage?',
  formIntro:
    'Wählen Sie zuerst die Art des Anliegens. Danach werden nur die Angaben abgefragt, die für eine erste Einordnung wirklich nötig sind.',

  labels: {
    anliegen: 'Art des Anliegens',
    name: 'Vor- und Nachname',
    email: 'E-Mail',
    telefon: 'Telefon',
    unternehmen: 'Unternehmen',
    sprache: 'Bevorzugte Sprache',
    weg: 'Bevorzugter Kontaktweg',
    nachricht: 'Kurze Beschreibung',
    datenschutz: 'Einverständnis zur Datenverarbeitung',
  },

  optional: 'optional',

  hints: {
    email: 'Für die Antwort auf Ihre Anfrage.',
    telefon: 'Nur nötig, wenn Sie einen Rückruf wünschen.',
    nachricht:
      'Bitte ohne vertrauliche Unterlagen, ohne Steuer-Identifikationsnummer und ohne Steuernummer.',
    datenschutz:
      'Ihre Angaben werden ausschließlich zur Bearbeitung dieser Anfrage verwendet. Einzelheiten finden Sie in der Datenschutzerklärung.',
  },

  privacyCheckboxLabel:
    'Ich habe die Datenschutzerklärung gelesen und bin mit der Verarbeitung meiner Angaben zur Bearbeitung dieser Anfrage einverstanden.',

  submit: 'Anfrage senden',
  submitting: 'Wird gesendet …',

  confidentiality:
    'Bitte übermitteln Sie über das allgemeine Kontaktformular keine Steuerbescheide, Steuer-IDs oder anderen sensiblen Unterlagen. Nach der ersten Abstimmung erhalten Sie Informationen zur sicheren Übermittlung.',

  noAttachments:
    'Dieses Formular nimmt bewusst keine Dateianhänge an. Damit ist ausgeschlossen, dass vertrauliche Unterlagen über einen ungesicherten Weg übermittelt werden.',

  success: {
    heading: 'Vielen Dank für Ihre Anfrage.',
    body: 'Ihre Nachricht wurde übermittelt. Bitte senden Sie noch keine vertraulichen Unterlagen per E-Mail. Falls weitere Informationen benötigt werden, erhalten Sie Hinweise zur sicheren Übermittlung.',
  },

  errors: {
    heading: 'Die Anfrage konnte nicht gesendet werden.',
    intro: 'Bitte prüfen Sie die folgenden Angaben:',
    generic:
      'Beim Senden ist ein technischer Fehler aufgetreten. Bitte versuchen Sie es später erneut oder rufen Sie an.',
    rateLimited:
      'Es wurden in kurzer Zeit mehrere Anfragen gesendet. Bitte versuchen Sie es später erneut oder rufen Sie an.',
    name: 'Bitte geben Sie Ihren Vor- und Nachnamen an.',
    email: 'Bitte geben Sie eine gültige E-Mail-Adresse an.',
    anliegen: 'Bitte wählen Sie die Art des Anliegens.',
    nachricht: 'Bitte beschreiben Sie Ihr Anliegen in mindestens zehn Zeichen.',
    nachrichtLang: 'Bitte kürzen Sie die Beschreibung auf höchstens 4000 Zeichen.',
    datenschutz: 'Ohne Ihr Einverständnis kann die Anfrage nicht bearbeitet werden.',
    sensitiveData:
      'Ihre Beschreibung enthält offenbar eine Steuer-Identifikationsnummer oder eine ähnliche Angabe. Bitte entfernen Sie diese — solche Daten dürfen nicht über dieses Formular übermittelt werden.',
  },

  directContact: {
    heading: 'Direkter Kontakt',
    phoneLabel: 'Telefon',
    emailLabelGeneral: 'Unternehmen und allgemeine Anfragen',
    emailLabelPrivate: 'Private Einkommensteuer',
    hoursLabel: 'Sprechzeiten',
    addressLabel: 'Anschrift',
  },

  anfahrt: {
    heading: 'Anfahrt',
    body: 'Die Kanzlei befindet sich in München-Solln. Ein Termin ist vorab erforderlich.',
    mapNote:
      'Eine interaktive Karte wird nicht automatisch geladen, weil dabei Daten an einen Drittanbieter übertragen würden. Die Adresse lässt sich über den Link in einer Kartenanwendung Ihrer Wahl öffnen.',
    mapLinkLabel: 'Adresse in einer Kartenanwendung öffnen',
  },

  seo: {
    intent:
      'Interessent möchte Kontakt aufnehmen, kennt aber die richtige Einstiegsform noch nicht und will wissen, wie mit vertraulichen Daten umgegangen wird.',
    focus: 'Steuerberaterin München Kontakt',
    supporting: [
      'Steuerberater München Termin',
      'Kanzlei Jasmina Hodzic Kontakt',
      'Steuerberatung München Anfrage',
    ],
    title: 'Kontakt und Mandatsanfrage | Kanzlei Jasmina Hodzic, München',
    description:
      'Mandatsanfrage, Rückruf oder Termin: Beschreiben Sie Ihr Anliegen. Kontaktdaten, Sprechzeiten und Anschrift der Kanzlei in München.',
    index: true,
  },
} as const
