/**
 * Startseite.
 *
 * Der Wortlaut folgt der redaktionellen Vorgabe des Auftraggebers und wurde
 * nicht durch generische Formulierungen ersetzt. Ergänzungen sind auf
 * Verbindungssätze und Mikrotexte begrenzt.
 */

export const hero = {
  eyebrow: 'Steuerberatung in München · persönlich & digital',
  h1: ['Komplexe Steuern.', 'Klare Entscheidungen.'],
  lead: 'Ob laufende Betreuung, internationaler Sachverhalt oder unternehmerischer Wandel: Wir bringen Struktur in steuerliche Fragen, erklären, was für Sie zählt, und begleiten die nächsten Schritte mit fachlicher Präzision.',
  audience: 'Für Unternehmen, Selbständige und Privatpersonen.',
  primaryCta: { label: 'Erstgespräch anfragen', href: '/kontakt' },
  secondaryCta: { label: 'Passende Beratung finden', href: '#beratung-finden' },
  credentialName: 'Jasmina Hodzic',
  credentialLine: 'Steuerberaterin · Wirtschaftsjuristin · LL.M. · M.A. Taxation',
  /** Wird nur nach Bestätigung der Beratungssprachen ausgeliefert. */
  languageLine: 'Beratung auf Deutsch und Bosnisch/Kroatisch/Serbisch.',
  formNote:
    'Bitte senden Sie über die erste Anfrage noch keine vertraulichen Steuerunterlagen.',
  /** Wörter, die die Signatur-Interaktion im Hero ordnet. */
  signatureWords: ['verstehen', 'ordnen', 'entscheiden'],
} as const

export const navigator = {
  id: 'beratung-finden',
  eyebrow: 'Wobei dürfen wir Sie unterstützen?',
  h2: ['Ihre Situation zuerst.', 'Die Steuer danach.'],
  intro:
    'Gute Beratung beginnt nicht bei Formularen, sondern bei der Frage, was Sie erreichen, verändern oder absichern möchten. Wählen Sie die Situation, die am besten zu Ihrem Anliegen passt.',
  ctaLabel: 'Beratung auswählen',
  options: [
    {
      title: 'Ich führe ein Unternehmen',
      text: 'Laufende Steuerberatung, Buchhaltung, Lohn, Jahresabschluss und steuerliche Planung im Zusammenhang betrachten.',
      href: '/unternehmen',
    },
    {
      title: 'Ich bin selbständig oder gründe',
      text: 'Von der steuerlichen Organisation bis zur passenden laufenden Betreuung.',
      href: '/unternehmen/laufende-steuerberatung',
      /** Der Gründungsteil wird erst nach Bestätigung genannt. */
      confirmSuffix: 'Gründung',
    },
    {
      title: 'Ich benötige private Steuerberatung',
      text: 'Steuererklärungen und persönliche Sachverhalte verständlich einordnen und zuverlässig bearbeiten.',
      href: '/privatpersonen/einkommensteuer',
    },
    {
      title: 'Mein Sachverhalt ist international',
      text: 'Steuerliche Fragen über Ländergrenzen hinweg strukturiert prüfen und nachvollziehbar erklären.',
      href: '/internationales-steuerrecht',
    },
    {
      title: 'Ich plane eine Erbschaft oder Schenkung',
      text: 'Vermögen vorausschauend übertragen und steuerliche Folgen frühzeitig berücksichtigen.',
      href: '/privatpersonen/erbschaft-und-schenkung',
    },
    {
      title: 'Mein Unternehmen verändert sich',
      text: 'Umstrukturierungen, Übertragungen und Umwandlungen steuerlich von Anfang an mitdenken.',
      href: '/unternehmen/umstrukturierung-und-umwandlung',
    },
  ],
} as const

export const philosophy = {
  eyebrow: 'Wie wir beraten',
  h2: ['Steuerberatung darf komplex sein.', 'Die Erklärung nicht.'],
  body: [
    'Steuerliche Entscheidungen wirken oft weit über die nächste Frist hinaus. Deshalb betrachten wir nicht nur einzelne Pflichten, sondern auch den Zusammenhang: Ihre aktuelle Situation, Ihre Ziele und die Folgen möglicher Entscheidungen.',
    'Unsere Aufgabe ist es, Komplexität nicht größer erscheinen zu lassen, sondern sie so zu ordnen, dass Sie nachvollziehen können, worum es geht und was als Nächstes wichtig ist.',
  ],
  principles: [
    {
      title: 'Verständlich',
      text: 'Sie erhalten keine Sammlung von Fachbegriffen, sondern eine klare Einordnung Ihrer Situation, der relevanten Optionen und der nächsten Schritte.',
    },
    {
      title: 'Vorausschauend',
      text: 'Wir denken nicht erst an die Steuer, wenn eine Entscheidung bereits getroffen wurde. Wo möglich, werden steuerliche Folgen frühzeitig berücksichtigt.',
    },
    {
      title: 'Persönlich',
      text: 'Hinter jedem Sachverhalt stehen Menschen, Unternehmen und Ziele. Beratung beginnt deshalb mit Zuhören und einer klaren Kommunikation.',
    },
    {
      title: 'Digital',
      text: 'Dokumente, Abstimmungen und Auswertungen sollen nicht mehr Aufwand verursachen als notwendig. Digitale Prozesse unterstützen die Zusammenarbeit, ohne den persönlichen Kontakt zu ersetzen.',
    },
  ],
} as const

export const signatureServices = {
  eyebrow: 'Schwerpunkte',
  h2: ['Wo gute Entscheidungen', 'besonders viel Klarheit brauchen.'],
  items: [
    {
      headline: 'Unternehmen laufend gut beraten',
      copy: 'Buchhaltung, Lohn, Jahresabschluss und Steuererklärungen sind keine voneinander getrennten Pflichten. Zusammen ergeben sie die Grundlage für verlässliche Auswertungen und fundierte unternehmerische Entscheidungen.',
      link: { label: 'Steuerberatung für Unternehmen', href: '/unternehmen' },
    },
    {
      headline: 'Grenzüberschreitende Sachverhalte richtig einordnen',
      copy: 'Sobald Einkommen, Vermögen, Wohnsitz oder geschäftliche Aktivitäten mehrere Länder berühren, entstehen zusätzliche steuerliche Fragen. Wir prüfen die relevanten Zusammenhänge, Doppelbesteuerungsabkommen und Meldepflichten.',
      link: { label: 'Internationales Steuerrecht', href: '/internationales-steuerrecht' },
    },
    {
      headline: 'Vermögen übertragen, bevor Zeitdruck entscheidet',
      copy: 'Erbschaften und Schenkungen betreffen nicht nur Zahlen, sondern häufig Familien, Unternehmen und langfristige Verantwortung. Eine frühzeitige Gestaltung schafft Raum, Alternativen sorgfältig zu prüfen.',
      link: { label: 'Erbschaft und Schenkung', href: '/privatpersonen/erbschaft-und-schenkung' },
    },
    {
      headline: 'Strukturen verändern.\nFolgen vorher verstehen.',
      copy: 'Ob Umwandlung, Übertragung, Beteiligungsveränderung oder Restrukturierung: Unternehmerische Veränderungen sollten steuerlich begleitet werden, bevor wesentliche Entscheidungen umgesetzt sind.',
      link: {
        label: 'Umstrukturierung und Umwandlung',
        href: '/unternehmen/umstrukturierung-und-umwandlung',
      },
    },
  ],
  overviewCta: { label: 'Alle Leistungen ansehen', href: '/leistungen' },
} as const

export const aboutTeaser = {
  eyebrow: 'Die Kanzlei',
  h2: ['Fachlich präzise.', 'Persönlich ansprechbar.'],
  body: [
    'Jasmina Hodzic ist Steuerberaterin und Wirtschaftsjuristin mit einem Master of Laws sowie einem Master of Arts in Taxation.',
    'Ihre berufliche Erfahrung umfasst kleine und mittelständische Kanzleien ebenso wie eine internationale Steuer- und Wirtschaftsprüfungsgesellschaft. Heute berät sie Unternehmen und Privatpersonen – mit besonderen Schwerpunkten im internationalen Steuerrecht sowie bei Erbschaft und Schenkung.',
  ],
  pullQuote:
    'Wer eine Entscheidung treffen soll, muss nicht jedes Gesetz kennen. Aber er sollte verstehen, welche Folgen diese Entscheidung haben kann.',
  secondParagraph:
    'Genau darin liegt der Anspruch der Kanzlei: steuerliche Zusammenhänge fachlich fundiert zu prüfen und so zu erklären, dass Mandanten ihre nächsten Schritte nachvollziehen können.',
  cta: { label: 'Jasmina Hodzic kennenlernen', href: '/kanzlei/jasmina-hodzic' },
} as const

export const languageSection = {
  eyebrow: 'Verständigung schafft Vertrauen',
  h2: ['Steuerfragen sind komplex genug.', 'Die Sprache sollte es nicht sein.'],
  body: 'Viele Menschen leben, arbeiten oder gründen in Deutschland und möchten steuerliche Entscheidungen in einer Sprache besprechen, in der keine wichtige Frage offenbleibt.',
  /** Nur nach ausdrücklicher Bestätigung. */
  confirmedStatement: 'Die Beratung ist auf Deutsch sowie Bosnisch/Kroatisch/Serbisch möglich.',
  secondary:
    'Fachbegriffe werden nicht einfach übersetzt. Entscheidend ist, dass Zusammenhänge, Pflichten und nächste Schritte wirklich verstanden werden.',
  cta: { label: 'Informationen auf BHS', href: '/bhs' },
} as const

export const processSection = {
  eyebrow: 'So beginnt die Zusammenarbeit',
  h2: ['Persönlich im Gespräch.', 'Strukturiert im Prozess.'],
  intro:
    'Eine gute digitale Zusammenarbeit bedeutet nicht weniger Kontakt. Sie bedeutet weniger unnötigen Aufwand und mehr Übersicht.',
  steps: [
    {
      number: '01',
      title: 'Anliegen klären',
      text: 'Sie schildern kurz Ihre Situation. Gemeinsam wird geklärt, welche Beratung benötigt wird und ob die Kanzlei der passende Ansprechpartner ist.',
    },
    {
      number: '02',
      title: 'Mandat und Unterlagen abstimmen',
      text: 'Sie erfahren, welche Informationen benötigt werden und wie Unterlagen sicher übermittelt werden können.',
    },
    {
      number: '03',
      title: 'Prüfen, einordnen, besprechen',
      text: 'Die relevanten steuerlichen Zusammenhänge werden geprüft und die nächsten Schritte verständlich mit Ihnen besprochen.',
    },
    {
      number: '04',
      title: 'Laufend begleitet',
      text: 'Bei laufenden Mandaten werden Fristen, Auswertungen und Abstimmungen in einen verlässlichen digitalen Prozess eingebunden.',
    },
  ],
  cta: { label: 'Zusammenarbeit anfragen', href: '/kontakt' },
} as const

/**
 * Vertrauensabschnitt.
 *
 * Solange keine freigegebenen, überprüfbaren Bewertungen vorliegen, tritt an
 * die Stelle von Bewertungen ausschließlich Nachweisbares: Qualifikation,
 * Berufsrecht, Prozess. Es werden keine Bewertungen, Zahlen oder Namen
 * erfunden.
 */
export const trustSection = {
  eyebrow: 'Erfahrungen aus der Zusammenarbeit',
  h2: 'Vertrauen entsteht nicht durch Behauptungen.',
  intro:
    'Deshalb stehen an dieser Stelle keine Bewertungen ohne nachvollziehbare Quelle. Was hier steht, ist überprüfbar.',
  evidence: [
    {
      title: 'Berufsbezeichnung und Qualifikation',
      text: 'Steuerberaterin und Wirtschaftsjuristin mit Master of Laws und Master of Arts in Taxation. Die Berufsbezeichnung „Steuerberaterin“ ist gesetzlich geschützt und setzt die Bestellung durch die zuständige Steuerberaterkammer voraus.',
      href: '/kanzlei/jasmina-hodzic',
      linkLabel: 'Qualifikation im Detail',
    },
    {
      title: 'Berufsrechtliche Bindung',
      text: 'Steuerberaterinnen und Steuerberater sind zu unabhängiger, eigenverantwortlicher, gewissenhafter und verschwiegener Berufsausübung verpflichtet. Die maßgeblichen Vorschriften und die zuständige Kammer sind im Impressum genannt.',
      href: '/impressum',
      linkLabel: 'Angaben im Impressum',
    },
    {
      title: 'Nachvollziehbarer Ablauf',
      text: 'Vor Beginn eines Mandats steht fest, welche Aufgaben übernommen werden, welche Unterlagen benötigt werden und auf welcher Grundlage abgerechnet wird.',
      href: '/digitale-zusammenarbeit',
      linkLabel: 'Ablauf der Zusammenarbeit',
    },
    {
      title: 'Sorgfalt bei vertraulichen Daten',
      text: 'Für die Übermittlung von Unterlagen wird ein geschützter Weg eingerichtet. Über das Kontaktformular und einfache E-Mail werden keine sensiblen Steuerunterlagen entgegengenommen.',
      href: '/datenschutz',
      linkLabel: 'Datenschutz',
    },
  ],
} as const

export const knowledgeSection = {
  eyebrow: 'Wissen, das weiterhilft',
  h2: ['Was sich ändert.', 'Und was es für Sie bedeutet.'],
  intro:
    'Neue Regeln und Urteile sind erst dann hilfreich, wenn klar wird, welche Konsequenzen sie für Unternehmen oder Privatpersonen haben.',
  cta: { label: 'Zum Wissensbereich', href: '/wissen' },
} as const

export const finalCta = {
  eyebrow: 'Der nächste Schritt',
  h2: ['Lassen Sie uns zuerst klären,', 'worum es bei Ihnen geht.'],
  body: 'Schildern Sie uns kurz Ihr Anliegen. Auf dieser Grundlage kann die Kanzlei prüfen, ob und in welcher Form eine Zusammenarbeit sinnvoll ist.',
  primaryCta: { label: 'Mandatsanfrage senden', href: '/kontakt' },
  secondaryCta: { label: 'Rückruf anfragen', href: '/kontakt?anliegen=rueckruf' },
  confidentiality:
    'Bitte übermitteln Sie über das allgemeine Kontaktformular keine Steuerbescheide, Steuer-IDs oder anderen sensiblen Unterlagen. Nach der ersten Abstimmung erhalten Sie Informationen zur sicheren Übermittlung.',
} as const

export const homeSeo = {
  intent:
    'Suchende in München wollen eine Steuerkanzlei finden, die ihre Situation versteht, die Zuständigkeit klar macht und erkennbar seriös arbeitet.',
  focus: 'Steuerberaterin München',
  supporting: [
    'Steuerberater München',
    'Steuerberatung München',
    'Steuerkanzlei München Unternehmen',
    'Steuerberaterin internationales Steuerrecht München',
  ],
  title: 'Steuerberaterin in München — Kanzlei Jasmina Hodzic',
  description:
    'Komplexe Steuern, klare Entscheidungen: Steuerberatung für Unternehmen, Selbständige und Privatpersonen in München. Internationales Steuerrecht, Erbschaft und Schenkung.',
  ogTitle: 'Kanzlei Jasmina Hodzic — Komplexe Steuern. Klare Entscheidungen.',
  ogDescription:
    'Steuerberatung in München für Unternehmen, Selbständige und Privatpersonen. Verständlich erklärt, vorausschauend begleitet.',
  index: true,
} as const
