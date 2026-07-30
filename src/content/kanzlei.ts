/**
 * Kanzleiseiten.
 *
 * Der Wortlaut der Über-uns-Passagen folgt der redaktionellen Vorgabe.
 * Es wird keine erfundene persönliche Entstehungsgeschichte ergänzt. Die
 * Fragen, die für ein persönlicheres Profil beantwortet werden müssen, sind
 * in docs/08-bestaetigen-checklist.md festgehalten.
 */

export const kanzleiOverview = {
  eyebrow: 'Über die Kanzlei',
  h1: 'Steuerliche Klarheit beginnt mit einem guten Verständnis Ihrer Situation.',
  lead: 'Steuerrecht ist komplex. Für Mandanten sollte die Zusammenarbeit mit ihrer Steuerkanzlei deshalb nicht zusätzlich kompliziert sein.',
  body: [
    'Kanzlei Jasmina Hodzic verbindet fachliche Präzision mit einer Kommunikation, die steuerliche Zusammenhänge nachvollziehbar macht. Im Mittelpunkt steht nicht nur die korrekte Bearbeitung einer Aufgabe, sondern auch die Frage, was eine steuerliche Regelung oder Entscheidung für den Mandanten konkret bedeutet.',
  ],
  sections: [
    {
      title: 'Jasmina Hodzic',
      text: 'Qualifikation, beruflicher Weg und Beratungsschwerpunkte.',
      href: '/kanzlei/jasmina-hodzic',
    },
    {
      title: 'Team',
      text: 'Wer die Mandate begleitet und wie Zuständigkeiten verteilt sind.',
      href: '/kanzlei/team',
    },
    {
      title: 'Werte und Arbeitsweise',
      text: 'Woran sich die Arbeit der Kanzlei messen lässt.',
      href: '/kanzlei/werte-und-arbeitsweise',
    },
    {
      title: 'Kooperationspartner',
      text: 'Wo die Kanzlei berät und wo andere Berufsträger zuständig sind.',
      href: '/kanzlei/kooperationspartner',
    },
  ],
  seo: {
    intent:
      'Interessent will wissen, wer hinter der Kanzlei steht, welche Qualifikation vorliegt und wie gearbeitet wird.',
    focus: 'Kanzlei Jasmina Hodzic München',
    supporting: [
      'Steuerberaterin München Wirtschaftsjuristin',
      'Steuerkanzlei München Solln',
      'Steuerberaterin LL.M. München',
    ],
    title: 'Über die Kanzlei | Jasmina Hodzic, Steuerberaterin in München',
    description:
      'Fachliche Präzision und verständliche Kommunikation: die Kanzlei Jasmina Hodzic in München — Qualifikation, Arbeitsweise und Zuständigkeiten.',
    index: true,
  },
} as const

export const jasminaPage = {
  eyebrow: 'Jasmina Hodzic',
  h1: 'Fachlich präzise.\nPersönlich ansprechbar.',
  lead: 'Jasmina Hodzic ist Steuerberaterin und Wirtschaftsjuristin mit einem Master of Laws und einem Master of Arts in Taxation.',
  body: [
    'Ihre berufliche Laufbahn führte sie durch kleine und mittelständische Kanzleien sowie in eine internationale Steuer- und Wirtschaftsprüfungsgesellschaft. Dadurch kennt sie sowohl die persönlichen Anforderungen inhabergeführter Unternehmen als auch die zusätzliche Komplexität internationaler Sachverhalte.',
    'Zu ihren Beratungsschwerpunkten zählen die steuerliche Betreuung von Unternehmen, internationale Steuerfragen sowie Erbschaft- und Schenkungsteuer. Darüber hinaus berät sie Privatpersonen bei ihren steuerlichen Anliegen.',
  ],
  pullQuote:
    'Wer eine Entscheidung treffen soll, muss nicht jedes Gesetz kennen. Aber er sollte verstehen, welche Folgen diese Entscheidung haben kann.',
  closing:
    'Genau darin liegt der Anspruch der Kanzlei: steuerliche Zusammenhänge fachlich fundiert zu prüfen und so zu erklären, dass Mandanten ihre nächsten Schritte nachvollziehen können.',

  qualificationHeading: 'Qualifikation',
  qualifications: [
    {
      label: 'Steuerberaterin',
      text: 'Gesetzlich geschützte Berufsbezeichnung. Sie setzt das Steuerberaterexamen und die Bestellung durch die zuständige Steuerberaterkammer voraus.',
    },
    {
      label: 'Wirtschaftsjuristin',
      text: 'Juristische Ausbildung mit wirtschaftsrechtlichem Schwerpunkt — Grundlage für die Arbeit an Sachverhalten, in denen Steuerrecht und Vertragsgestaltung zusammentreffen.',
    },
    {
      label: 'Master of Laws (LL.M.)',
      text: 'Weiterführender juristischer Abschluss.',
    },
    {
      label: 'Master of Arts in Taxation',
      text: 'Weiterführender Abschluss mit steuerlichem Schwerpunkt.',
    },
  ],

  focusHeading: 'Beratungsschwerpunkte',
  focus: [
    {
      label: 'Unternehmen',
      text: 'Laufende Betreuung, Abschlüsse und die steuerliche Begleitung unternehmerischer Entscheidungen.',
      href: '/unternehmen',
    },
    {
      label: 'Internationales Steuerrecht',
      text: 'Grenzüberschreitende Sachverhalte, Doppelbesteuerungsabkommen sowie Melde- und Dokumentationspflichten.',
      href: '/internationales-steuerrecht',
    },
    {
      label: 'Erbschaft und Schenkung',
      text: 'Anzeigepflichten, Bewertung, Begünstigungen und die Vorbereitung von Übertragungen.',
      href: '/privatpersonen/erbschaft-und-schenkung',
    },
  ],

  titleNote:
    'Hinweis: Die genannten Schwerpunkte beschreiben die inhaltliche Ausrichtung der Beratung. Es handelt sich nicht um amtlich verliehene Fachberaterbezeichnungen.',

  cta: { label: 'Persönliches Gespräch anfragen', href: '/kontakt' },

  seo: {
    intent:
      'Interessent prüft die Person hinter der Kanzlei: Qualifikation, Erfahrung, Schwerpunkte und Haltung.',
    focus: 'Jasmina Hodzic Steuerberaterin',
    supporting: [
      'Steuerberaterin München LL.M. Taxation',
      'Wirtschaftsjuristin Steuerberaterin München',
      'Steuerberaterin internationales Steuerrecht',
    ],
    title: 'Jasmina Hodzic — Steuerberaterin, Wirtschaftsjuristin, LL.M.',
    description:
      'Steuerberaterin und Wirtschaftsjuristin mit LL.M. und M.A. Taxation in München. Schwerpunkte: Unternehmen, internationales Steuerrecht, Erbschaft und Schenkung.',
    index: true,
  },
} as const

export const teamPage = {
  eyebrow: 'Team',
  h1: 'Wer ein Mandat begleitet,\nsollte benannt sein.',
  lead: 'Mandanten sollen wissen, mit wem sie sprechen und wer welche Arbeitsschritte übernimmt. Deshalb werden an dieser Stelle nur Personen genannt, deren Rolle bestätigt ist.',
  /** Solange keine Bestätigung vorliegt, erscheint dieser sachliche Text. */
  pendingHeading: 'Angaben in Vorbereitung',
  pendingBody: [
    'Die Vorstellung des Teams wird veröffentlicht, sobald Anzahl, Rollen und Namen bestätigt sind und die Nutzungsrechte an den Aufnahmen geklärt sind.',
    'Bis dahin gilt: Die fachliche Verantwortung für jedes Mandat liegt bei Jasmina Hodzic, Steuerberaterin. Wer welche Arbeitsschritte übernimmt, wird bei der Einrichtung des Mandats offengelegt.',
  ],
  distinctionHeading: 'Klare Abgrenzung',
  distinctionIntro:
    'Bei Angaben zu Mitarbeitenden wird unterschieden, damit keine falsche Größenordnung entsteht:',
  distinction: [
    'angestellte Mitarbeitende der Kanzlei',
    'Berufsträger mit eigener Bestellung',
    'Dienstleister für Buchhaltungsarbeiten',
    'unabhängige Kooperationspartner mit eigener Verantwortung',
  ],
  distinctionNote:
    'Kooperationspartner werden nicht als Team der Kanzlei dargestellt. Sie handeln in eigener Verantwortung.',
  cta: { label: 'Zu den Kooperationspartnern', href: '/kanzlei/kooperationspartner' },
  seo: {
    intent: 'Interessent will wissen, wie groß die Kanzlei ist und wer das Mandat bearbeitet.',
    focus: 'Kanzlei Jasmina Hodzic Team',
    supporting: ['Steuerkanzlei München Mitarbeiter', 'Ansprechpartner Steuerkanzlei München'],
    title: 'Team der Kanzlei | Jasmina Hodzic, München',
    description:
      'Wer ein Mandat begleitet und wie Zuständigkeiten verteilt sind — mit klarer Abgrenzung zwischen Kanzlei und unabhängigen Kooperationspartnern.',
    index: true,
  },
} as const

export const valuesPage = {
  eyebrow: 'Werte und Arbeitsweise',
  h1: 'Vier Sätze, an denen sich die Arbeit\nder Kanzlei messen lässt.',
  lead: 'Werte sind nur dann etwas wert, wenn man an ihnen etwas prüfen kann. Deshalb stehen hier keine Adjektive, sondern Verhaltensregeln.',
  values: [
    {
      title: 'Klarheit vor Fachsprache',
      text: 'Eine fachlich richtige Antwort ist erst dann wirklich hilfreich, wenn der Mandant sie nachvollziehen kann.',
      test: 'Prüfbar daran, dass Sie nach einem Gespräch erklären können, worum es geht — nicht nur, was zu tun ist.',
    },
    {
      title: 'Vorausschau vor Reaktion',
      text: 'Wo es der Sachverhalt ermöglicht, sollten steuerliche Folgen geprüft werden, bevor eine wesentliche Entscheidung getroffen wird.',
      test: 'Prüfbar daran, dass vor Terminen und Entscheidungen aktiv auf offene Punkte hingewiesen wird.',
    },
    {
      title: 'Digital, aber nicht distanziert',
      text: 'Digitale Prozesse sollen Wege verkürzen und Übersicht schaffen. Die persönliche Beratung bleibt ihr Kern.',
      test: 'Prüfbar daran, dass ein Gespräch möglich bleibt, auch wenn der Ablauf digital organisiert ist.',
    },
    {
      title: 'Verantwortung im Umgang mit Daten',
      text: 'Steuerliche Informationen sind besonders sensibel. Datenschutz, sichere Übermittlung und Diskretion müssen sichtbar Teil des Prozesses sein.',
      test: 'Prüfbar daran, dass für Unterlagen ein geschützter Weg eingerichtet wird und nicht auf E-Mail-Anhänge ausgewichen wird.',
    },
  ],
  professionalHeading: 'Berufsrechtlicher Rahmen',
  professionalBody: [
    'Steuerberaterinnen und Steuerberater üben einen freien Beruf aus und sind zu unabhängiger, eigenverantwortlicher, gewissenhafter, verschwiegener sowie zu sachlicher Berufsausübung verpflichtet. Für die Verschwiegenheit gilt: Sie besteht auch nach Ende des Mandats und erstreckt sich auf alles, was im Rahmen der Tätigkeit bekannt wird.',
    'Aus diesem Rahmen folgt auch, was auf dieser Website nicht steht: keine Erfolgsversprechen, keine Aussagen über garantierte Steuerersparnis und keine vergleichende Werbung.',
  ],
  cta: { label: 'Zusammenarbeit anfragen', href: '/kontakt' },
  seo: {
    intent:
      'Interessent will einschätzen, wie die Kanzlei arbeitet und ob er ihr vertrauliche Daten anvertrauen möchte.',
    focus: 'Steuerkanzlei Arbeitsweise München',
    supporting: ['Steuerberater Verschwiegenheit', 'Steuerkanzlei Werte Beratung'],
    title: 'Werte und Arbeitsweise | Kanzlei Jasmina Hodzic',
    description:
      'Klarheit vor Fachsprache, Vorausschau vor Reaktion, digital ohne Distanz und Verantwortung im Umgang mit Daten — nachprüfbar formuliert.',
    index: true,
  },
} as const

export const partnersPage = {
  eyebrow: 'Kooperationspartner',
  h1: 'Gute Beratung weiß,\nwo ihre Zuständigkeit endet.',
  lead: 'Viele Sachverhalte berühren Bereiche, die nicht zur steuerlichen Beratung gehören. Dann ist die richtige Antwort nicht eine eigene Einschätzung, sondern ein Hinweis auf die zuständige Stelle.',
  boundariesHeading: 'Wo andere Berufsträger zuständig sind',
  boundaries: [
    {
      label: 'Rechtsanwaltschaft',
      text: 'Vertragsgestaltung, Gesellschaftsrecht, Arbeitsrecht, Erbrecht sowie die Verteidigung in Steuerstrafverfahren.',
    },
    {
      label: 'Notariat',
      text: 'Beurkundungen, Grundstücksübertragungen, Umwandlungen und Handelsregisteranmeldungen.',
    },
    {
      label: 'Wirtschaftsprüfung',
      text: 'Gesetzliche und freiwillige Prüfungen von Jahresabschlüssen.',
    },
    {
      label: 'Beratung im Ausland',
      text: 'Beurteilungen nach ausländischem Steuerrecht und Registrierungen in anderen Staaten.',
    },
    {
      label: 'Finanz- und Versicherungsberatung',
      text: 'Anlage-, Finanzierungs- und Versicherungsberatung. Diese Leistungen erbringt die Kanzlei nicht und vermittelt sie nicht.',
    },
  ],
  pendingHeading: 'Namentliche Nennung',
  pendingBody: [
    'Konkrete Kooperationspartner werden erst genannt, wenn die Zusammenarbeit und die Nennung von beiden Seiten bestätigt sind.',
    'Für Mandanten bleibt in jedem Fall erkennbar, wer eine Leistung erbringt und wer sie verantwortet. Eine Beauftragung Dritter erfolgt nicht ohne Ihr Einverständnis.',
  ],
  cta: { label: 'Anliegen schildern', href: '/kontakt' },
  seo: {
    intent:
      'Interessent will wissen, ob die Kanzlei alles selbst macht und wie mit angrenzenden Rechtsgebieten umgegangen wird.',
    focus: 'Kooperationspartner Steuerkanzlei München',
    supporting: ['Steuerberater Rechtsanwalt Zusammenarbeit', 'Steuerkanzlei Netzwerk München'],
    title: 'Kooperationspartner und Zuständigkeiten | Kanzlei Jasmina Hodzic',
    description:
      'Klare Abgrenzung: Was die Kanzlei berät und wo Rechtsanwaltschaft, Notariat, Wirtschaftsprüfung oder eine Beratung im Ausland zuständig sind.',
    index: true,
  },
} as const
