import type { ServicePage } from '../types'

/**
 * Gründungsberatung.
 *
 * Die Facebook-Kommunikation der Kanzlei spricht davon, Menschen beim Aufbau
 * eines Unternehmens in Deutschland zu unterstützen. Ob das eine formale,
 * benennbare Leistung der Kanzlei ist, ist noch nicht bestätigt. Die Seite ist
 * daher vollständig vorbereitet, wird aber weder verlinkt noch indexiert,
 * solange `confirmations.companyFormationService` auf `false` steht.
 */
export const gruendenService: ServicePage = {
  slug: 'unternehmen-gruenden',
  hub: null,
  navLabel: 'Unternehmen gründen',
  eyebrow: 'Unternehmen gründen',
  h1: 'Die steuerliche Organisation gehört\nan den Anfang, nicht an das erste Schreiben.',
  lead: 'Bei einer Gründung fallen viele Entscheidungen in kurzer Zeit: Rechtsform, Anmeldungen, Buchhaltung, Umsatzsteuer, Löhne. Was hier festgelegt wird, wirkt über Jahre.',
  seo: {
    intent:
      'Person will in Deutschland ein Unternehmen gründen und sucht steuerliche Begleitung von Anfang an, einschließlich Anmeldungen und laufender Organisation.',
    focus: 'Steuerberater Unternehmensgründung München',
    supporting: [
      'Gründung GmbH Steuerberater München',
      'Fragebogen zur steuerlichen Erfassung Hilfe',
      'Kleinunternehmerregelung Beratung München',
      'Rechtsformwahl Steuerberater München',
    ],
    title: 'Unternehmensgründung begleiten | Jasmina Hodzic',
    description:
      'Steuerliche Begleitung bei der Gründung in Deutschland: Rechtsform, Anmeldung beim Finanzamt, Umsatzsteuer, Buchhaltung und laufende Organisation.',
    index: false,
  },
  situation: {
    heading: 'Was Gründende meist zu spät erfahren',
    body: [
      'Dass die Wahl der Rechtsform nicht nur eine Haftungsfrage ist. Dass die Entscheidung über die Kleinunternehmerregelung Bindungswirkung haben kann. Dass Vorsteuer aus Anschaffungen vor der Anmeldung möglicherweise nicht verloren ist. Dass die erste Umsatzsteuer-Voranmeldung früher fällig sein kann als erwartet.',
      'Keine dieser Fragen ist schwer, wenn sie am Anfang gestellt wird. Nachträglich sind einige davon nicht mehr korrigierbar.',
    ],
  },
  forWhom: {
    heading: 'Für wen die Beratung geeignet ist',
    items: [
      'Personen, die eine selbständige oder freiberufliche Tätigkeit aufnehmen',
      'Gründungsteams, die eine Kapitalgesellschaft errichten',
      'Personen, die aus dem Ausland heraus in Deutschland gründen',
      'Nebenberuflich Selbständige, die die Abgrenzung zum Arbeitsverhältnis klären möchten',
    ],
  },
  scope: {
    heading: 'Welche Punkte begleitet werden',
    items: [
      {
        label: 'Rechtsform aus steuerlicher Sicht',
        text: 'Einordnung, welche steuerlichen Folgen die in Betracht kommenden Rechtsformen haben. Die gesellschaftsrechtliche Gestaltung erfolgt durch Notariat und Rechtsanwaltschaft.',
      },
      {
        label: 'Anmeldung beim Finanzamt',
        text: 'Unterstützung beim Fragebogen zur steuerlichen Erfassung, einschließlich der Angaben, die spätere Vorauszahlungen und Meldezeiträume bestimmen.',
      },
      {
        label: 'Umsatzsteuer',
        text: 'Klärung, ob die Kleinunternehmerregelung in Betracht kommt, welche Folgen ein Verzicht hat und wie Rechnungen zu stellen sind.',
      },
      {
        label: 'Aufzeichnungen von Anfang an',
        text: 'Festlegung, wie Belege erfasst und aufbewahrt werden, damit die erste Buchhaltung nicht rekonstruiert werden muss.',
      },
      {
        label: 'Erste Beschäftigte',
        text: 'Was vor der ersten Anstellung zu klären ist: Anmeldungen, Abrechnungslauf und Fristen.',
      },
      {
        label: 'Übergang in die laufende Betreuung',
        text: 'Festlegung des künftigen Rhythmus, damit nach der Gründung nicht wieder von vorn begonnen wird.',
      },
    ],
  },
  needed: {
    heading: 'Welche Angaben zu Beginn helfen',
    items: [
      'geplante Tätigkeit und voraussichtlicher Umsatz im ersten Jahr',
      'ob allein oder mit weiteren Beteiligten gegründet wird',
      'ob die Tätigkeit haupt- oder nebenberuflich erfolgt',
      'ob Anschaffungen bereits getätigt wurden',
      'ob Kunden oder Lieferanten im Ausland vorgesehen sind',
    ],
  },
  boundaries: {
    heading: 'Abgrenzung',
    body: [
      'Gesellschaftsvertrag, Beurkundung, Handelsregisteranmeldung, gewerbe- und aufenthaltsrechtliche Fragen sowie Förderberatung sind nicht Gegenstand der steuerlichen Beratung. Wo sie erforderlich sind, wird darauf hingewiesen.',
    ],
  },
  faq: [
    {
      q: 'Wann sollte die Kanzlei einbezogen werden?',
      a: 'Vor der Anmeldung beim Finanzamt. Die dort gemachten Angaben bestimmen unter anderem die Vorauszahlungen und die Meldezeiträume und lassen sich nachträglich nur mit Aufwand ändern.',
    },
    {
      q: 'Ist die Kleinunternehmerregelung immer sinnvoll?',
      a: 'Nein. Sie vereinfacht die Abwicklung, schließt aber den Vorsteuerabzug aus. Bei höheren Anfangsinvestitionen oder überwiegend unternehmerischen Kunden kann ein Verzicht sinnvoller sein. Die Entscheidung hat Bindungswirkung und sollte vorher besprochen werden.',
    },
    {
      q: 'Kann ich aus dem Ausland in Deutschland gründen?',
      a: 'Das ist möglich. Zusätzlich zu klären sind dann die steuerliche Ansässigkeit, die Zuordnung der Einkünfte und mögliche Registrierungspflichten. Diese Fragen werden gemeinsam mit dem Bereich Internationales betrachtet.',
    },
  ],
  related: [
    'unternehmen/laufende-steuerberatung',
    'unternehmen/finanzbuchhaltung',
    'internationales-steuerrecht/unternehmen-mit-auslandsbezug',
  ],
  cta: {
    heading: 'Gründung besprechen',
    body: 'Beschreiben Sie kurz die geplante Tätigkeit und den Zeitpunkt. Bitte noch keine Vertragsunterlagen senden.',
  },
  requires: 'companyFormationService',
}

/**
 * Digitale Zusammenarbeit.
 *
 * Wichtig: Es werden keine Produkt- oder Portalnamen genannt, solange
 * `confirmations.technologyNames` bzw. `confirmations.datev` nicht erteilt
 * sind. Beschrieben wird ausschließlich der Ablauf.
 */
export const digitalService: ServicePage = {
  slug: 'digitale-zusammenarbeit',
  hub: null,
  navLabel: 'Digitale Zusammenarbeit',
  eyebrow: 'Digitale Zusammenarbeit',
  h1: 'Digital heißt nicht weniger Kontakt.\nEs heißt weniger Reibung.',
  lead: 'Eine gute digitale Zusammenarbeit ersetzt kein Gespräch. Sie sorgt dafür, dass Unterlagen dort ankommen, wo sie hingehören, dass nichts zweimal gesucht wird und dass Sie jederzeit wissen, woran gearbeitet wird.',
  seo: {
    intent:
      'Interessent will wissen, wie die Zusammenarbeit praktisch abläuft, wie Unterlagen sicher übermittelt werden und ob Beratung ohne Kanzleibesuch möglich ist.',
    focus: 'digitale Steuerberatung München',
    supporting: [
      'Steuerberater online Zusammenarbeit',
      'Unterlagen sicher an Steuerberater senden',
      'digitale Belegübermittlung Kanzlei',
      'Online-Termin Steuerberater München',
    ],
    title: 'Digitale Zusammenarbeit mit der Kanzlei | Jasmina Hodzic',
    description:
      'Wie die Zusammenarbeit abläuft: sichere Übermittlung von Unterlagen, digitale Abstimmung, Online-Termine und ein verlässlicher Rhythmus.',
    index: true,
  },
  situation: {
    heading: 'Was digitale Zusammenarbeit im Alltag ausmacht',
    body: [
      'Nicht die Software entscheidet, ob Zusammenarbeit funktioniert, sondern die Klarheit der Abläufe: Welcher Weg gilt für Unterlagen? Wer meldet Veränderungen bis wann? Wo sehen Sie, was fertig ist? Und wie werden vertrauliche Dokumente übermittelt, ohne dass sie in einem E-Mail-Postfach liegen bleiben?',
      'Diese Punkte werden am Anfang festgelegt und bleiben dann gleich. Das ist der eigentliche Gewinn — nicht die Anzahl der Werkzeuge.',
    ],
  },
  forWhom: {
    heading: 'Für wen das passt',
    items: [
      'Unternehmen, die Belege bereits digital erhalten und nicht mehr drucken möchten',
      'Mandanten, für die ein Termin in der Kanzlei mit Anfahrt verbunden wäre',
      'Mandate, in denen mehrere Personen im Unternehmen Unterlagen beisteuern',
      'Mandanten, die einen festen Rhythmus und nachvollziehbare Zuständigkeiten möchten',
    ],
  },
  scope: {
    heading: 'Wie die Zusammenarbeit organisiert ist',
    items: [
      {
        label: 'Ein festgelegter Übermittlungsweg',
        text: 'Zu Beginn wird ein geschützter Weg für die Übermittlung von Unterlagen eingerichtet und erklärt. Dieser Weg gilt anschließend für alle Unterlagen — nicht abwechselnd E-Mail, Messenger und Papier.',
      },
      {
        label: 'Klare Termine',
        text: 'Für laufende Mandate wird ein Rhythmus vereinbart: bis wann Unterlagen vorliegen, wann Auswertungen kommen, wann Meldungen erfolgen.',
      },
      {
        label: 'Besprechungen nach Wahl',
        text: 'Termine sind persönlich in der Kanzlei, telefonisch oder als Videotermin möglich. Der Inhalt bleibt derselbe.',
      },
      {
        label: 'Nachvollziehbare Abstimmung',
        text: 'Offene Punkte werden gesammelt und gemeinsam abgearbeitet, statt einzeln per Rückfrage zu wandern.',
      },
      {
        label: 'Aufbewahrung',
        text: 'Sie behalten Ihre Originalunterlagen. Die Kanzlei arbeitet mit den übermittelten Daten und weist darauf hin, welche Unterlagen Sie selbst aufbewahren müssen.',
      },
    ],
  },
  process: {
    heading: 'So beginnt die Zusammenarbeit',
    steps: [
      {
        label: 'Anliegen klären',
        text: 'Sie schildern kurz Ihre Situation. Gemeinsam wird geklärt, welche Beratung benötigt wird und ob die Kanzlei der passende Ansprechpartner ist.',
      },
      {
        label: 'Mandat und Unterlagen abstimmen',
        text: 'Sie erfahren, welche Informationen benötigt werden und wie Unterlagen sicher übermittelt werden können.',
      },
      {
        label: 'Prüfen, einordnen, besprechen',
        text: 'Die relevanten steuerlichen Zusammenhänge werden geprüft und die nächsten Schritte verständlich mit Ihnen besprochen.',
      },
      {
        label: 'Laufend begleitet',
        text: 'Bei laufenden Mandaten werden Fristen, Auswertungen und Abstimmungen in einen verlässlichen digitalen Prozess eingebunden.',
      },
    ],
  },
  boundaries: {
    heading: 'Umgang mit vertraulichen Unterlagen',
    body: [
      'Steuerliche Unterlagen gehören zu den sensibelsten Daten, die es gibt. Deshalb gilt: Über das allgemeine Kontaktformular und über einfache E-Mail werden keine Steuerbescheide, Steuer-Identifikationsnummern, Lohnunterlagen oder Nachlassdokumente übermittelt. Nach der ersten Abstimmung erhalten Sie einen geschützten Weg.',
      'Auch Messenger-Dienste sind für die Übermittlung von Unterlagen nicht geeignet, selbst wenn der erste Kontakt darüber zustande kommt.',
    ],
  },
  faq: [
    {
      q: 'Ist eine vollständig digitale Zusammenarbeit möglich?',
      a: 'Die Übermittlung von Unterlagen, die Abstimmung und Besprechungen können digital erfolgen. Ob im Einzelfall ein persönlicher Termin sinnvoll ist, hängt vom Sachverhalt ab und wird gemeinsam entschieden.',
    },
    {
      q: 'Welche Software wird eingesetzt?',
      a: 'Die konkret genutzten Anwendungen werden bei der Einrichtung des Mandats benannt und erklärt, damit die Angaben auf dieser Seite stets dem tatsächlichen Stand entsprechen.',
    },
    {
      q: 'Muss ich meine Belege sortieren?',
      a: 'Eine Vorsortierung hilft, ist aber nicht Voraussetzung. Wichtig ist Vollständigkeit: Fehlende Belege verursachen mehr Aufwand als unsortierte.',
    },
    {
      q: 'Kann ich Unterlagen weiterhin in Papierform bringen?',
      a: 'Das ist möglich. Der digitale Weg ist das Angebot, nicht die Bedingung.',
    },
  ],
  related: [
    'unternehmen/finanzbuchhaltung',
    'unternehmen/laufende-steuerberatung',
    'privatpersonen/einkommensteuer',
  ],
  cta: {
    heading: 'Zusammenarbeit anfragen',
    body: 'Schildern Sie Ihr Anliegen. Danach erhalten Sie die Hinweise zum sicheren Weg für Ihre Unterlagen.',
  },
}
