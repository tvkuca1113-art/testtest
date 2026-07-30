import type { HubPage, ServicePage } from '../types'

export const unternehmenHub: HubPage = {
  slug: 'unternehmen',
  navLabel: 'Für Unternehmen',
  eyebrow: 'Steuerberatung für Unternehmen',
  h1: 'Zahlen erfüllen Pflichten.\nZusammenhänge ermöglichen Entscheidungen.',
  lead: 'Buchhaltung, Lohn, Jahresabschluss und Steuererklärungen erzeugen zahlreiche Zahlen. Ihr eigentlicher Wert entsteht jedoch erst, wenn diese Zahlen verlässlich, rechtzeitig und im Zusammenhang betrachtet werden.',
  seo: {
    intent:
      'Unternehmerin oder Unternehmer in München sucht eine Steuerkanzlei für die laufende Betreuung und will vorab erkennen, welche Aufgaben übernommen werden und wie zusammengearbeitet wird.',
    focus: 'Steuerberater für Unternehmen München',
    supporting: [
      'Steuerberatung GmbH München',
      'Steuerberater Mittelstand München',
      'laufende Buchhaltung Steuerkanzlei München',
      'Jahresabschluss Steuerberater München',
    ],
    title: 'Steuerberatung für Unternehmen in München | Jasmina Hodzic',
    description:
      'Laufende Steuerberatung, Buchhaltung, Lohn, Jahresabschluss und Steuerplanung für Unternehmen in München — im Zusammenhang betrachtet, verständlich erklärt.',
    index: true,
  },
  intro: [
    'Die meisten steuerlichen Aufgaben eines Unternehmens wiederholen sich: Belege werden erfasst, Voranmeldungen übermittelt, Löhne abgerechnet, Abschlüsse erstellt, Erklärungen abgegeben. Genau diese Regelmäßigkeit führt dazu, dass Zusammenhänge übersehen werden.',
    'Wir betrachten die laufenden Pflichten deshalb nicht als getrennte Vorgänge, sondern als ein zusammenhängendes System: Was in der Buchhaltung erfasst wird, prägt die Auswertung. Was die Auswertung zeigt, beeinflusst unternehmerische Entscheidungen. Und was entschieden wird, wirkt auf den Abschluss und die Steuerlast des Folgejahres.',
  ],
  order: [
    'unternehmen/laufende-steuerberatung',
    'unternehmen/finanzbuchhaltung',
    'unternehmen/lohnbuchhaltung',
    'unternehmen/jahresabschluss-und-steuererklaerungen',
    'unternehmen/betriebswirtschaftliche-beratung',
    'unternehmen/steuerplanung',
    'unternehmen/umstrukturierung-und-umwandlung',
  ],
  closing: {
    heading: 'Sie wissen noch nicht,\nwelcher Umfang zu Ihnen passt?',
    body: 'Das ist der Normalfall. Schildern Sie Ihre Ausgangslage — Rechtsform, Größenordnung, was aktuell selbst erledigt wird und wo es hakt. Auf dieser Grundlage lässt sich der sinnvolle Umfang der Zusammenarbeit besprechen.',
  },
}

export const unternehmenServices: ServicePage[] = [
  {
    slug: 'unternehmen/laufende-steuerberatung',
    hub: 'unternehmen',
    navLabel: 'Laufende Steuerberatung',
    eyebrow: 'Laufende Steuerberatung',
    h1: 'Pflichten, die verlässlich laufen.\nFragen, die dazwischen beantwortet werden.',
    lead: 'Laufende Betreuung bedeutet nicht nur, Fristen einzuhalten. Sie bedeutet auch, dass für Zwischenfragen jemand erreichbar ist, der den Sachverhalt bereits kennt.',
    seo: {
      intent:
        'Unternehmen sucht dauerhafte steuerliche Betreuung und will wissen, welche Aufgaben laufend übernommen werden und wie die Abstimmung organisiert ist.',
      focus: 'laufende Steuerberatung München',
      supporting: [
        'Steuerberater laufende Betreuung',
        'Steuerberaterwechsel München',
        'Steuerberater GmbH laufende Beratung',
      ],
      title: 'Laufende Steuerberatung für Unternehmen | Kanzlei Jasmina Hodzic',
      description:
        'Laufende steuerliche Betreuung für Unternehmen in München: Fristen, Voranmeldungen, Auswertungen und eine feste Ansprechpartnerin für Zwischenfragen.',
      index: true,
    },
    situation: {
      heading: 'Wie sich das im Alltag zeigt',
      body: [
        'Ein Kunde fragt, ob eine Rechnung ohne Umsatzsteuer gestellt werden darf. Ein Mitarbeiter soll einen Firmenwagen bekommen. Das Finanzamt kündigt eine Umsatzsteuer-Sonderprüfung an. Eine geplante Investition soll noch in dieses Jahr fallen — oder besser nicht.',
        'Solche Fragen entstehen zwischen den Terminen und lassen sich selten aufschieben. Sie brauchen eine Antwort, die den Betrieb kennt: die Rechtsform, die Umsatzstruktur, die bisherige Handhabung.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      items: [
        'GmbHs, UGs und andere Kapitalgesellschaften mit laufendem Betrieb',
        'Personengesellschaften, insbesondere GbR, OHG und KG',
        'Einzelunternehmen und gewerbliche Betriebe',
        'Freiberufliche Praxen und Selbständige mit dauerhaftem Beratungsbedarf',
        'Unternehmen, die den Steuerberater wechseln und dabei einen geordneten Übergang benötigen',
      ],
    },
    scope: {
      heading: 'Welche Aufgaben übernommen werden',
      intro:
        'Der Umfang wird zu Beginn schriftlich festgelegt. Sie wissen dadurch, was in der Kanzlei liegt und was im Unternehmen bleibt.',
      items: [
        {
          label: 'Fristen und Übermittlungen',
          text: 'Überwachung der steuerlichen Fristen sowie Erstellung und Übermittlung der laufenden Anmeldungen, insbesondere Umsatzsteuer-Voranmeldungen und Lohnsteuer-Anmeldungen.',
        },
        {
          label: 'Laufende Auskünfte',
          text: 'Beantwortung steuerlicher Fragen aus dem Tagesgeschäft, etwa zur Rechnungsstellung, zum Vorsteuerabzug oder zur Behandlung einzelner Geschäftsvorfälle.',
        },
        {
          label: 'Auswertungen',
          text: 'Bereitstellung und Erläuterung der monatlichen oder quartalsweisen Auswertungen. Nicht nur die Übermittlung der Zahlen, sondern die Einordnung dessen, was sie zeigen.',
        },
        {
          label: 'Korrespondenz mit dem Finanzamt',
          text: 'Bearbeitung des Schriftverkehrs, Prüfung von Bescheiden, Stellungnahmen und Anträge im Rahmen des vereinbarten Mandats.',
        },
        {
          label: 'Vertretung gegenüber Behörden',
          text: 'Vertretung in steuerlichen Verfahren, einschließlich Einspruchsverfahren und Begleitung von Prüfungen.',
        },
      ],
    },
    needed: {
      heading: 'Welche Informationen zu Beginn benötigt werden',
      intro:
        'Bitte senden Sie diese Unterlagen nicht mit der ersten Anfrage. Sie erhalten vorab Hinweise zur sicheren Übermittlung.',
      items: [
        'Rechtsform, Gesellschafterstruktur und Handelsregisterauszug, sofern vorhanden',
        'Steuernummer und zuständiges Finanzamt',
        'letzte Jahresabschlüsse und Steuererklärungen sowie die zugehörigen Bescheide',
        'bestehende Buchhaltungssoftware und Art der bisherigen Belegübergabe',
        'laufende Verfahren, offene Prüfungen oder bekannte Streitpunkte',
        'bei einem Wechsel: Kontaktdaten der bisherigen Kanzlei für die Unterlagenübergabe',
      ],
    },
    process: {
      heading: 'Wie die laufende Zusammenarbeit funktioniert',
      steps: [
        {
          label: 'Übernahme',
          text: 'Bestandsaufnahme, Klärung des Umfangs, Vollmacht und geordnete Übernahme der Daten. Bei einem Wechsel wird der Zeitpunkt so gewählt, dass keine Periode ungeklärt bleibt.',
        },
        {
          label: 'Monatlicher Rhythmus',
          text: 'Belege werden digital übermittelt, verarbeitet und abgestimmt. Anschließend erhalten Sie die Auswertung mit den Punkten, die auffällig sind.',
        },
        {
          label: 'Jahresabschluss',
          text: 'Vorbereitung, Abstimmung offener Positionen, Erstellung des Abschlusses und der Erklärungen sowie ein Gespräch über das Ergebnis.',
        },
        {
          label: 'Vorausschau',
          text: 'Vor wesentlichen Entscheidungen und zum Jahresende werden die steuerlichen Folgen besprochen, solange noch Gestaltungsraum besteht.',
        },
      ],
    },
    decisions: {
      heading: 'Welche Entscheidungen frühzeitig besprochen werden sollten',
      items: [
        'geplante Investitionen und deren zeitliche Einordnung',
        'Geschäftsführerbezüge, Tantiemen und Gewinnverwendung',
        'Aufnahme neuer Gesellschafter oder Veränderung von Beteiligungen',
        'Aufnahme von Auslandsgeschäft oder Beschäftigung im Ausland',
        'Gründung weiterer Gesellschaften und Leistungsbeziehungen zwischen ihnen',
        'Aufgabe oder Verlagerung von Geschäftsbereichen',
      ],
    },
    boundaries: {
      heading: 'Was nicht Teil der Leistung ist',
      body: [
        'Rechtsberatung außerhalb der steuerlichen Beratung, Anlage- und Finanzierungsvermittlung sowie Wirtschaftsprüfungsleistungen gehören nicht zum Mandat. Wo eine solche Frage auftritt, wird sie benannt, damit Sie sie an die richtige Stelle geben können.',
      ],
    },
    faq: [
      {
        q: 'Wie funktioniert der Wechsel des Steuerberaters?',
        a: 'Der Wechsel ist üblich und organisatorisch geregelt. Nach Mandatserteilung und Vollmacht werden die Unterlagen und Buchhaltungsdaten von der bisherigen Kanzlei angefordert. Sinnvoll ist ein Wechsel meist zum Beginn eines Wirtschaftsjahres oder nach Abgabe eines Abschlusses — möglich ist er aber grundsätzlich jederzeit.',
      },
      {
        q: 'Bleibt eine feste Ansprechpartnerin zuständig?',
        a: 'Ja. Die fachliche Verantwortung für das Mandat liegt bei Jasmina Hodzic. Wer welche Arbeitsschritte übernimmt, wird zu Beginn transparent gemacht.',
      },
      {
        q: 'Wie werden die Kosten berechnet?',
        a: 'Die Vergütung von Steuerberatern richtet sich nach der Steuerberatervergütungsverordnung (StBVV). Sie kennt Wert-, Zeit- und Betragsrahmengebühren; für bestimmte Leistungen sind auch Pauschalvereinbarungen möglich. Welche Grundlage für Ihr Mandat gilt, wird vor Beginn schriftlich vereinbart.',
      },
      {
        q: 'Ist eine vollständig digitale Zusammenarbeit möglich?',
        a: 'Die Übermittlung von Unterlagen, die Abstimmung und Besprechungen können digital erfolgen. Wie das im Einzelnen abläuft, ist auf der Seite zur digitalen Zusammenarbeit beschrieben.',
      },
    ],
    related: [
      'unternehmen/finanzbuchhaltung',
      'unternehmen/jahresabschluss-und-steuererklaerungen',
      'unternehmen/steuerplanung',
      'digitale-zusammenarbeit',
    ],
    cta: {
      heading: 'Laufende Betreuung anfragen',
      body: 'Beschreiben Sie kurz Rechtsform, Größenordnung und was aktuell im Unternehmen selbst erledigt wird. Daraus ergibt sich der sinnvolle Umfang.',
    },
  },

  {
    slug: 'unternehmen/finanzbuchhaltung',
    hub: 'unternehmen',
    navLabel: 'Finanzbuchhaltung',
    eyebrow: 'Finanzbuchhaltung',
    h1: 'Eine Buchhaltung ist erst dann gut,\nwenn man ihr etwas entnehmen kann.',
    lead: 'Belege richtig zu erfassen ist die Pflicht. Der Nutzen entsteht, wenn die Buchhaltung monatlich zeigt, wie das Unternehmen tatsächlich steht — und das rechtzeitig, um darauf zu reagieren.',
    seo: {
      intent:
        'Unternehmen sucht eine Kanzlei für die laufende Finanzbuchhaltung und will Ablauf, Belegübergabe und Auswertungen verstehen.',
      focus: 'Finanzbuchhaltung München',
      supporting: [
        'Buchhaltung Steuerberater München',
        'Umsatzsteuer-Voranmeldung Kanzlei',
        'digitale Belegübermittlung Buchhaltung',
        'GoBD Buchhaltung München',
      ],
      title: 'Finanzbuchhaltung für Unternehmen München | Jasmina Hodzic',
      description:
        'Laufende Finanzbuchhaltung mit digitaler Belegübermittlung, Umsatzsteuer-Voranmeldungen und monatlichen Auswertungen, die erklärt werden.',
      index: true,
    },
    situation: {
      heading: 'Woran es in der Praxis meist liegt',
      body: [
        'Die Buchhaltung ist fertig, aber vier Wochen zu spät. Die Auswertung weist einen Gewinn aus, der sich nicht mit dem Bankkonto deckt. Offene Posten stehen seit Monaten unverändert in der Liste. Eine Umsatzsteuer-Voranmeldung musste korrigiert werden.',
        'Solche Punkte sind selten Rechenfehler. Sie entstehen, wenn Belege unvollständig ankommen, wenn Zuordnungen unklar sind oder wenn niemand die Auswertung liest, bevor sie verschickt wird.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Buchführung übernommen wird',
      items: [
        'Unternehmen, die die Buchhaltung vollständig auslagern möchten',
        'Unternehmen, die intern vorerfassen und eine laufende Prüfung und Abstimmung benötigen',
        'Betriebe mit erhöhtem umsatzsteuerlichem Abstimmungsbedarf, etwa bei Leistungen ins Ausland',
        'Unternehmen, die von Papierbelegen auf einen digitalen Ablauf umstellen möchten',
      ],
    },
    scope: {
      heading: 'Welche Aufgaben übernommen werden',
      items: [
        {
          label: 'Laufende Buchführung',
          text: 'Erfassung und Verbuchung der Geschäftsvorfälle, Kontenabstimmung sowie Führung der Debitoren- und Kreditorenkonten.',
        },
        {
          label: 'Umsatzsteuer',
          text: 'Erstellung und Übermittlung der Umsatzsteuer-Voranmeldungen, Prüfung der umsatzsteuerlichen Behandlung einzelner Vorgänge sowie der Rechnungsangaben.',
        },
        {
          label: 'Zahlungsverkehr im Überblick',
          text: 'Führung offener Posten, damit erkennbar bleibt, welche Forderungen und Verbindlichkeiten tatsächlich noch offen sind.',
        },
        {
          label: 'Auswertungen',
          text: 'Monatliche oder quartalsweise Ergebnisrechnung, Entwicklung im Zeitvergleich und Erläuterung der wesentlichen Abweichungen.',
        },
        {
          label: 'Vorbereitung des Abschlusses',
          text: 'Laufende Klärung von Sachverhalten, die sonst erst im Jahresabschluss auffallen — etwa Anzahlungen, Rückstellungen oder abgrenzungsbedürftige Posten.',
        },
      ],
    },
    needed: {
      heading: 'Welche Unterlagen laufend benötigt werden',
      items: [
        'Ausgangs- und Eingangsrechnungen des jeweiligen Zeitraums',
        'Kontoauszüge aller Geschäftskonten sowie Zahlungsdienstleister-Abrechnungen',
        'Kassenaufzeichnungen, sofern Barverkehr vorliegt',
        'Verträge, die laufende Buchungen auslösen, etwa Miete, Leasing oder Darlehen',
        'Angaben zu Vorgängen mit Auslandsbezug, damit die umsatzsteuerliche Behandlung geprüft werden kann',
      ],
    },
    process: {
      heading: 'Wie der monatliche Ablauf organisiert ist',
      steps: [
        {
          label: 'Übermittlung',
          text: 'Belege werden digital übermittelt. Der Weg wird zu Beginn festgelegt und bleibt gleich, damit nichts verloren geht.',
        },
        {
          label: 'Verarbeitung',
          text: 'Verbuchung und Abstimmung. Unklare Vorgänge werden gesammelt und gemeinsam geklärt, nicht geschätzt.',
        },
        {
          label: 'Meldung',
          text: 'Fristgerechte Übermittlung der Voranmeldungen an das Finanzamt.',
        },
        {
          label: 'Auswertung',
          text: 'Sie erhalten die Auswertung mit einem kurzen Hinweis darauf, was sich verändert hat und was Beachtung verdient.',
        },
      ],
    },
    decisions: {
      heading: 'Was sich mit einer aktuellen Buchhaltung besser entscheiden lässt',
      items: [
        'ob eine geplante Investition in diesem oder im nächsten Jahr sinnvoller liegt',
        'ob die Liquidität ausreicht, um Vorauszahlungen und Zahlungsziele einzuhalten',
        'ob Preise und Margen sich tatsächlich so entwickeln wie angenommen',
        'ob eine Anpassung der Steuervorauszahlungen beantragt werden sollte',
      ],
    },
    faq: [
      {
        q: 'Können wir intern weiter selbst buchen?',
        a: 'Ja. In diesem Fall wird der Umfang so festgelegt, dass klar ist, welche Arbeiten intern erfolgen und welche in der Kanzlei geprüft, abgestimmt und gemeldet werden.',
      },
      {
        q: 'Wie werden Belege übermittelt?',
        a: 'Digital, über einen zu Beginn festgelegten Weg. Belege sollten nicht per einfacher E-Mail und nicht über Messenger übermittelt werden. Konkrete Hinweise erhalten Sie bei der Einrichtung des Mandats.',
      },
      {
        q: 'Wann liegt die Auswertung vor?',
        a: 'Das hängt davon ab, wann die Unterlagen vollständig vorliegen, und wird zu Beginn vereinbart. Ein fester Rhythmus ist Teil der Absprache.',
      },
      {
        q: 'Was passiert bei einer Umsatzsteuer-Sonderprüfung?',
        a: 'Die Prüfung wird begleitet: Anforderungen werden geprüft, Unterlagen zusammengestellt und die Kommunikation mit der Finanzverwaltung im Rahmen des Mandats übernommen.',
      },
    ],
    related: [
      'unternehmen/laufende-steuerberatung',
      'unternehmen/betriebswirtschaftliche-beratung',
      'unternehmen/jahresabschluss-und-steuererklaerungen',
      'digitale-zusammenarbeit',
    ],
    cta: {
      heading: 'Buchhaltung besprechen',
      body: 'Sagen Sie kurz, wie die Buchhaltung heute läuft und woran es hängt — Zeitpunkt, Vollständigkeit oder Aussagekraft.',
    },
  },

  {
    slug: 'unternehmen/lohnbuchhaltung',
    hub: 'unternehmen',
    navLabel: 'Lohnbuchhaltung',
    eyebrow: 'Lohnbuchhaltung',
    h1: 'Löhne sind termingebunden.\nFehler werden dort besonders schnell sichtbar.',
    lead: 'Bei der Lohnabrechnung treffen Steuerrecht, Sozialversicherung und Arbeitsverhältnisse zusammen. Termine sind eng, und Korrekturen betreffen immer Menschen, die auf ihre Abrechnung schauen.',
    seo: {
      intent:
        'Unternehmen mit Beschäftigten sucht eine Kanzlei für die Lohnabrechnung und will Umfang, Termine und Zuständigkeiten kennen.',
      focus: 'Lohnbuchhaltung München',
      supporting: [
        'Lohnabrechnung Steuerberater München',
        'Gehaltsabrechnung Kanzlei München',
        'Lohnsteuer Anmeldung Steuerberater',
        'Sozialversicherungsmeldungen Lohnbüro',
      ],
      title: 'Lohnbuchhaltung für Unternehmen München | Jasmina Hodzic',
      description:
        'Laufende Lohn- und Gehaltsabrechnung, Meldungen an Finanzamt und Sozialversicherung, Bescheinigungen und Begleitung von Prüfungen.',
      index: true,
    },
    situation: {
      heading: 'Typische Ausgangslagen',
      body: [
        'Eine Mitarbeiterin geht in Elternzeit. Ein Minijob überschreitet unbemerkt die Grenze. Ein Firmenwagen wird auch privat genutzt. Eine Aushilfe arbeitet kurzfristig, aber wiederholt. Ein Mitarbeiter zieht ins Ausland und möchte weiter aus dem Ausland arbeiten.',
        'Jeder dieser Fälle verändert die Abrechnung — und zwar ab dem Monat, in dem er eintritt. Damit sie richtig abgebildet wird, muss die Kanzlei rechtzeitig davon erfahren.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Lohnabrechnung übernommen wird',
      items: [
        'Unternehmen mit wenigen bis mittleren Beschäftigtenzahlen',
        'Betriebe mit Minijobs, kurzfristiger Beschäftigung oder wechselnden Stundenmodellen',
        'Gesellschaften mit angestellten Geschäftsführern',
        'Unternehmen mit Beschäftigten, deren Wohnsitz oder Arbeitsort im Ausland liegt — hier wird die Beurteilung gemeinsam mit dem Bereich Internationales geklärt',
      ],
    },
    scope: {
      heading: 'Welche Aufgaben übernommen werden',
      items: [
        {
          label: 'Laufende Abrechnung',
          text: 'Monatliche Lohn- und Gehaltsabrechnung einschließlich der Berücksichtigung von Zuschlägen, Sachbezügen, Einmalzahlungen und Abwesenheiten.',
        },
        {
          label: 'Meldungen',
          text: 'Lohnsteuer-Anmeldungen an das Finanzamt sowie Beitragsnachweise und Meldungen an die Sozialversicherungsträger.',
        },
        {
          label: 'An- und Abmeldungen',
          text: 'Anmeldung neuer Beschäftigter, Abmeldung bei Austritt und Bearbeitung der Veränderungen im laufenden Beschäftigungsverhältnis.',
        },
        {
          label: 'Bescheinigungen',
          text: 'Erstellung der erforderlichen Bescheinigungen und Auskünfte, etwa für Krankenkassen, Behörden oder Beschäftigte.',
        },
        {
          label: 'Prüfungen',
          text: 'Begleitung von Lohnsteuer-Außenprüfungen und Betriebsprüfungen der Sozialversicherung im Rahmen des Mandats.',
        },
      ],
    },
    needed: {
      heading: 'Welche Angaben benötigt werden',
      items: [
        'Arbeitsverträge und vereinbarte Vergütungsbestandteile',
        'Stammdaten der Beschäftigten einschließlich Angaben zur Krankenkasse',
        'monatliche Veränderungen: Ein- und Austritte, Fehlzeiten, variable Bezüge',
        'Angaben zu Sachbezügen, insbesondere zur Fahrzeugnutzung',
        'bei Auslandsbezug: Wohnsitz, Tätigkeitsort und Dauer der Tätigkeit im Ausland',
      ],
    },
    process: {
      heading: 'Wie der Monatslauf organisiert ist',
      steps: [
        {
          label: 'Meldeschluss',
          text: 'Ein fester monatlicher Termin, bis zu dem Veränderungen vorliegen müssen. Er wird zu Beginn vereinbart.',
        },
        {
          label: 'Abrechnung und Prüfung',
          text: 'Erstellung der Abrechnungen und Prüfung der Auffälligkeiten gegenüber dem Vormonat.',
        },
        {
          label: 'Freigabe und Meldung',
          text: 'Abstimmung mit Ihnen, anschließend Übermittlung der Meldungen und Bereitstellung der Unterlagen.',
        },
        {
          label: 'Jahresarbeiten',
          text: 'Jahresmeldungen, Lohnkonten und die Abstimmung mit der Finanzbuchhaltung.',
        },
      ],
    },
    boundaries: {
      heading: 'Abgrenzung zur arbeitsrechtlichen Beratung',
      body: [
        'Die Abrechnung setzt das um, was arbeitsrechtlich vereinbart ist. Die Gestaltung von Arbeitsverträgen, Kündigungen und arbeitsrechtliche Streitfragen sind Rechtsberatung und gehören zur Rechtsanwaltschaft. Wo eine arbeitsrechtliche Klärung nötig ist, wird darauf hingewiesen.',
      ],
    },
    faq: [
      {
        q: 'Bis wann müssen Änderungen gemeldet werden?',
        a: 'Bis zu einem festen monatlichen Termin, der zu Beginn der Zusammenarbeit vereinbart wird. Änderungen, die später eintreffen, werden im Folgemonat berücksichtigt oder erfordern eine Korrekturabrechnung.',
      },
      {
        q: 'Erhalten Beschäftigte ihre Abrechnung direkt?',
        a: 'Das ist möglich und wird bei der Einrichtung festgelegt. Entscheidend ist ein Weg, über den die Abrechnung geschützt zugestellt wird und der nicht von einzelnen Personen im Betrieb abhängt.',
      },
      {
        q: 'Was ist bei Beschäftigten mit Wohnsitz im Ausland zu beachten?',
        a: 'Hier ist zunächst zu klären, welcher Staat das Besteuerungsrecht hat und welches Sozialversicherungsrecht anzuwenden ist. Beides folgt eigenen Regeln und muss vor der ersten Abrechnung beurteilt werden.',
      },
    ],
    related: [
      'unternehmen/laufende-steuerberatung',
      'unternehmen/finanzbuchhaltung',
      'internationales-steuerrecht/international-mobile-personen',
    ],
    cta: {
      heading: 'Lohnabrechnung anfragen',
      body: 'Nennen Sie die Anzahl der Beschäftigten und Besonderheiten wie Minijobs, Firmenwagen oder Tätigkeit im Ausland.',
    },
  },

  {
    slug: 'unternehmen/jahresabschluss-und-steuererklaerungen',
    hub: 'unternehmen',
    navLabel: 'Jahresabschluss und Steuererklärungen',
    eyebrow: 'Jahresabschluss und Steuererklärungen',
    h1: 'Der Abschluss schließt ein Jahr ab.\nGelesen wird er für das nächste.',
    lead: 'Ein Jahresabschluss erfüllt handels- und steuerrechtliche Anforderungen. Zugleich ist er die Grundlage, auf der Banken, Gesellschafter und Sie selbst das Unternehmen beurteilen.',
    seo: {
      intent:
        'Unternehmen benötigt Jahresabschluss und betriebliche Steuererklärungen und will wissen, was dafür gebraucht wird und was danach besprochen wird.',
      focus: 'Jahresabschluss Steuerberater München',
      supporting: [
        'Bilanz erstellen Steuerberater München',
        'Körperschaftsteuererklärung München',
        'EÜR Steuerberater München',
        'Steuerbescheid prüfen Kanzlei',
      ],
      title: 'Jahresabschluss und Steuererklärungen | Kanzlei Jasmina Hodzic',
      description:
        'Erstellung von Jahresabschlüssen und betrieblichen Steuererklärungen in München — mit Erläuterung des Ergebnisses und Prüfung der Bescheide.',
      index: true,
    },
    situation: {
      heading: 'Was Mandanten daran meist beschäftigt',
      body: [
        'Der Abschluss liegt vor, aber es bleibt unklar, warum das Ergebnis so ausgefallen ist. Die Steuernachzahlung kommt überraschend. Die Bank fragt nach Unterlagen, die kurzfristig zusammengestellt werden müssen. Ein Bescheid weicht von der Erklärung ab, ohne dass der Grund erkennbar wäre.',
        'Der Abschluss ist deshalb nicht mit der Übermittlung erledigt. Er ist erst dann abgeschlossen, wenn nachvollziehbar ist, was er aussagt — und was daraus für das laufende Jahr folgt.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Erstellung übernommen wird',
      items: [
        'Kapitalgesellschaften mit Bilanzierungspflicht',
        'Personengesellschaften mit Bilanz oder Einnahmenüberschussrechnung',
        'Einzelunternehmen und Freiberufler mit Gewinnermittlung',
        'Unternehmen, die für Bank, Gesellschafter oder Förderstellen belastbare Zahlen benötigen',
      ],
    },
    scope: {
      heading: 'Welche Arbeiten dazugehören',
      items: [
        {
          label: 'Gewinnermittlung',
          text: 'Erstellung des Jahresabschlusses nach handels- und steuerrechtlichen Vorgaben oder der Einnahmenüberschussrechnung — je nach Rechtsform und Größe.',
        },
        {
          label: 'Abgrenzung und Bewertung',
          text: 'Prüfung von Rückstellungen, Abgrenzungen, Abschreibungen und Bewertungsfragen sowie Abstimmung der Bestände.',
        },
        {
          label: 'Steuererklärungen',
          text: 'Erstellung der betrieblichen Erklärungen, insbesondere Körperschaftsteuer- oder Feststellungserklärung, Gewerbesteuer- und Umsatzsteuerjahreserklärung.',
        },
        {
          label: 'Offenlegung',
          text: 'Vorbereitung der offenzulegenden Unterlagen, soweit eine Offenlegungspflicht besteht.',
        },
        {
          label: 'Bescheidprüfung',
          text: 'Abgleich der Bescheide mit den abgegebenen Erklärungen und, wo erforderlich, Einlegung eines Einspruchs innerhalb der Frist.',
        },
        {
          label: 'Abschlussgespräch',
          text: 'Erläuterung des Ergebnisses, der Steuerbelastung und der Punkte, die im laufenden Jahr Beachtung verdienen.',
        },
      ],
    },
    needed: {
      heading: 'Welche Unterlagen benötigt werden',
      items: [
        'vollständige Buchhaltung des Geschäftsjahres',
        'Bestandsnachweise, etwa Inventur, Anlagenverzeichnis und offene Posten',
        'Kontoauszüge und Saldenbestätigungen zum Abschlussstichtag',
        'Darlehens-, Leasing- und Mietverträge',
        'Gesellschafterbeschlüsse mit Auswirkung auf das Geschäftsjahr',
        'Vorjahresabschluss und Vorjahresbescheide, sofern die Kanzlei diese nicht bereits hat',
      ],
    },
    decisions: {
      heading: 'Welche Fragen der Abschluss regelmäßig aufwirft',
      items: [
        'ob die laufenden Vorauszahlungen zur tatsächlichen Ertragslage passen',
        'ob Gewinne ausgeschüttet, einbehalten oder anders verwendet werden sollen',
        'ob die Vergütung der Geschäftsführung angemessen abgebildet ist',
        'ob die Rechtsform noch zur wirtschaftlichen Entwicklung passt',
        'ob sich bei Investitionen zeitliche Gestaltungsmöglichkeiten ergeben',
      ],
    },
    faq: [
      {
        q: 'Wie lange dauert die Erstellung?',
        a: 'Das hängt maßgeblich davon ab, wie vollständig die Buchhaltung und die Bestandsnachweise vorliegen. Ein realistischer Zeitplan wird nach Sichtung der Unterlagen vereinbart.',
      },
      {
        q: 'Was passiert, wenn der Bescheid abweicht?',
        a: 'Der Bescheid wird mit der Erklärung abgeglichen. Weicht er ab, wird die Ursache geklärt und, wo es sachlich begründet ist, innerhalb der Einspruchsfrist reagiert.',
      },
      {
        q: 'Können auch Vorjahre nachgeholt werden?',
        a: 'Rückständige Abschlüsse und Erklärungen können aufgearbeitet werden. Sinnvoll ist, dabei zuerst den Stand gegenüber dem Finanzamt zu klären, insbesondere laufende Fristen, Schätzungen oder Verspätungszuschläge.',
      },
    ],
    related: [
      'unternehmen/finanzbuchhaltung',
      'unternehmen/betriebswirtschaftliche-beratung',
      'unternehmen/steuerplanung',
    ],
    cta: {
      heading: 'Abschluss anfragen',
      body: 'Nennen Sie Rechtsform, Geschäftsjahr und den Stand der Buchhaltung. Daraus ergibt sich, was noch benötigt wird.',
    },
  },

  {
    slug: 'unternehmen/betriebswirtschaftliche-beratung',
    hub: 'unternehmen',
    navLabel: 'Betriebswirtschaftliche Beratung',
    eyebrow: 'Betriebswirtschaftliche Beratung',
    h1: 'Auswertungen beantworten selten die Frage,\ndie man tatsächlich hat.',
    lead: 'Zahlen zeigen, was passiert ist. Für Entscheidungen braucht es die Übersetzung: Woher kommt die Veränderung, was ist saisonal, was ist strukturell, und was bedeutet das für die nächsten Monate.',
    seo: {
      intent:
        'Unternehmerin oder Unternehmer will die eigenen Zahlen besser verstehen, Liquidität planen und Entscheidungen auf belastbarer Grundlage treffen.',
      focus: 'betriebswirtschaftliche Beratung München',
      supporting: [
        'Liquiditätsplanung Steuerberater München',
        'BWA verstehen Steuerberater',
        'Kennzahlen Beratung Mittelstand München',
      ],
      title: 'Betriebswirtschaftliche Beratung München | Jasmina Hodzic',
      description:
        'Auswertungen lesen, Liquidität planen, Entwicklungen einordnen: betriebswirtschaftliche Beratung für Unternehmen und Selbständige in München.',
      index: true,
    },
    situation: {
      heading: 'Fragen, die dahinter stehen',
      body: [
        'Der Umsatz steigt, das Konto wird trotzdem knapper. Ein Auftrag war groß, aber am Ende nicht auskömmlich. Eine Investition wäre möglich — die Frage ist, ob sie tragbar ist. Vorauszahlungen und Nachzahlungen fallen zusammen in einen Monat.',
        'Das sind keine Buchhaltungsfragen. Es sind Fragen nach Zusammenhang und Zeitpunkt, und sie lassen sich nur mit Zahlen beantworten, die man richtig liest.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      items: [
        'Unternehmen, die wachsen und deren Steuerung mitwachsen muss',
        'Betriebe mit schwankender Auftragslage und angespannter Liquidität',
        'Selbständige, die Preise und Kapazität überprüfen möchten',
        'Unternehmen, die Zahlen für Bank, Gesellschafter oder Förderstellen aufbereiten müssen',
      ],
    },
    scope: {
      heading: 'Welche Aufgaben übernommen werden',
      items: [
        {
          label: 'Auswertungen lesen',
          text: 'Gemeinsame Durchsicht der Ergebnisrechnung: was ist einmalig, was ist saisonal, was ist eine strukturelle Veränderung.',
        },
        {
          label: 'Liquiditätsplanung',
          text: 'Vorschau auf die zahlungswirksamen Monate, einschließlich Steuerterminen, Vorauszahlungen und bekannten Großzahlungen.',
        },
        {
          label: 'Kennzahlen mit Bezug',
          text: 'Wenige Kennzahlen, die zum Geschäftsmodell passen — nicht ein umfangreiches Berichtswesen, das niemand nutzt.',
        },
        {
          label: 'Entscheidungsvorbereitung',
          text: 'Durchrechnen konkreter Vorhaben, etwa Einstellung, Investition oder Preisänderung, mit Blick auf Ergebnis und Steuerwirkung.',
        },
        {
          label: 'Unterlagen für Dritte',
          text: 'Aufbereitung der Zahlen für Bankgespräche oder Gesellschafterberichte, sodass Fragen vorher geklärt sind.',
        },
      ],
    },
    boundaries: {
      heading: 'Wo die Grenze liegt',
      body: [
        'Die Beratung bezieht sich auf betriebswirtschaftliche Zusammenhänge und deren steuerliche Wirkung. Sie umfasst keine Anlageberatung, keine Vermittlung von Finanzierungen oder Versicherungen und keine Aussage darüber, wie sich Märkte entwickeln werden.',
      ],
    },
    faq: [
      {
        q: 'Brauchen wir dafür eine monatliche Buchhaltung?',
        a: 'Belastbare Aussagen setzen aktuelle Zahlen voraus. Je später die Buchhaltung vorliegt, desto stärker ist die Beratung eine Rückschau. Ein monatlicher oder quartalsweiser Rhythmus ist deshalb die Grundlage.',
      },
      {
        q: 'Ist das auch für kleine Unternehmen sinnvoll?',
        a: 'Ja. Bei kleineren Betrieben geht es meist um wenige, klar benannte Fragen: Auskömmlichkeit der Preise, Liquidität über das Jahr und die Einordnung von Vorauszahlungen.',
      },
      {
        q: 'Wird eine Planung für die Bank erstellt?',
        a: 'Zahlen können für ein Bankgespräch aufbereitet und erläutert werden. Eine Zusage oder eine bestimmte Bewertung durch die Bank kann daraus nicht abgeleitet werden.',
      },
    ],
    related: [
      'unternehmen/finanzbuchhaltung',
      'unternehmen/steuerplanung',
      'unternehmen/jahresabschluss-und-steuererklaerungen',
    ],
    cta: {
      heading: 'Zahlen gemeinsam durchgehen',
      body: 'Nennen Sie die Frage, die Sie beschäftigt. Sie ist der bessere Ausgangspunkt als eine allgemeine Auswertung.',
    },
  },

  {
    slug: 'unternehmen/steuerplanung',
    hub: 'unternehmen',
    navLabel: 'Steuerplanung',
    eyebrow: 'Steuerplanung',
    h1: 'Die meisten Gestaltungsräume\nschließen sich mit der Umsetzung.',
    lead: 'Nach dem Jahresende lässt sich vieles nur noch feststellen. Wird die steuerliche Wirkung vorher betrachtet, bleibt Raum, zwischen Alternativen zu wählen — sachlich begründet und dokumentiert.',
    seo: {
      intent:
        'Unternehmen möchte steuerliche Folgen geplanter Entscheidungen vorher kennen und wissen, wann welche Gestaltung noch möglich ist.',
      focus: 'Steuerplanung Unternehmen München',
      supporting: [
        'Steuergestaltung GmbH München',
        'Steuerberater vorausschauende Planung',
        'Gewinnverwendung Steuerberater München',
      ],
      title: 'Steuerplanung für Unternehmen in München | Kanzlei Jasmina Hodzic',
      description:
        'Steuerliche Folgen unternehmerischer Entscheidungen frühzeitig prüfen: Gestaltungsräume, Zeitpunkte und Dokumentation — vor der Umsetzung.',
      index: true,
    },
    situation: {
      heading: 'Wann Planung tatsächlich hilft',
      body: [
        'Ein Gesellschafter soll aufgenommen werden. Ein Grundstück soll in die Gesellschaft eingebracht werden. Eine Beteiligung soll verkauft werden. Ein zweites Unternehmen soll gegründet werden, das Leistungen an das erste erbringt.',
        'In all diesen Fällen entscheidet die Reihenfolge mit über die steuerliche Wirkung. Wird der Vertrag zuerst unterschrieben und danach die Steuer betrachtet, ist die Beratung häufig auf die Feststellung des Ergebnisses beschränkt.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      items: [
        'Gesellschaften vor wesentlichen Investitions- oder Finanzierungsentscheidungen',
        'Unternehmen mit mehreren Gesellschaften und Leistungsbeziehungen zwischen ihnen',
        'Gesellschafter, die Beteiligungen erwerben, übertragen oder verkaufen möchten',
        'Betriebe, bei denen sich Ertragslage oder Geschäftsmodell deutlich verändert',
        'Unternehmen, die erstmals grenzüberschreitend tätig werden',
      ],
    },
    scope: {
      heading: 'Wie die Prüfung abläuft',
      items: [
        {
          label: 'Ausgangslage feststellen',
          text: 'Beteiligte, Rechtsformen, Beteiligungshöhen, Haltefristen und bisherige steuerliche Behandlung werden festgehalten. Ohne diesen Schritt bleibt jede Aussage vorläufig.',
        },
        {
          label: 'Vorhaben präzisieren',
          text: 'Was soll erreicht werden — und bis wann. Häufig zeigt sich hier, dass mehrere Wege zum Ziel führen.',
        },
        {
          label: 'Alternativen prüfen',
          text: 'Steuerliche Folgen der Varianten, einschließlich Fristen, Sperrfristen und Folgewirkungen in späteren Jahren.',
        },
        {
          label: 'Ergebnis dokumentieren',
          text: 'Sie erhalten eine nachvollziehbare Darstellung: Annahmen, Beurteilung, offene Punkte und die Frage, was sich ändert, wenn eine Annahme nicht eintritt.',
        },
        {
          label: 'Umsetzung begleiten',
          text: 'Begleitung bis zur Umsetzung, damit die tatsächliche Ausgestaltung mit der Beurteilung übereinstimmt.',
        },
      ],
    },
    decisions: {
      heading: 'Was regelmäßig zu früh entschieden wird',
      items: [
        'Verträge werden unterzeichnet, bevor die steuerliche Wirkung geprüft ist',
        'Übertragungen erfolgen ohne Blick auf Sperr- und Behaltensfristen',
        'Leistungsbeziehungen zwischen verbundenen Unternehmen bleiben ohne Vereinbarung',
        'Auslandsaktivitäten beginnen, bevor Melde- und Dokumentationspflichten geklärt sind',
      ],
    },
    boundaries: {
      heading: 'Was Steuerplanung nicht leisten kann',
      body: [
        'Es gibt keine Zusicherung einer bestimmten Steuerlast, keine garantierte Anerkennung durch das Finanzamt und keine garantierte Rechtssicherheit. Eine Beurteilung stützt sich auf die geltende Rechtslage, die Rechtsprechung und die Verwaltungsauffassung zum Zeitpunkt der Beratung. Ändert sich einer dieser Punkte, ändert sich die Beurteilung.',
        'Wo Rechtsunsicherheit besteht, wird sie benannt — einschließlich der Frage, ob eine verbindliche Auskunft der Finanzverwaltung sinnvoll ist.',
      ],
    },
    faq: [
      {
        q: 'Wann ist der richtige Zeitpunkt für ein Gespräch?',
        a: 'Sobald ein Vorhaben konkret wird und noch nichts unterschrieben ist. Zu diesem Zeitpunkt bestehen in der Regel die meisten Gestaltungsmöglichkeiten.',
      },
      {
        q: 'Erhalten wir eine schriftliche Beurteilung?',
        a: 'Ja. Bei Sachverhalten mit erheblicher Auswirkung wird das Ergebnis schriftlich festgehalten, einschließlich der zugrunde gelegten Annahmen.',
      },
      {
        q: 'Was ist eine verbindliche Auskunft?',
        a: 'Ein Antrag, mit dem die steuerliche Beurteilung eines geplanten, noch nicht umgesetzten Sachverhalts vorab beim Finanzamt geklärt wird. Sie ist gebührenpflichtig und nicht in jedem Fall sinnvoll — ob sie sich anbietet, wird im Einzelfall besprochen.',
      },
    ],
    related: [
      'unternehmen/umstrukturierung-und-umwandlung',
      'unternehmen/jahresabschluss-und-steuererklaerungen',
      'internationales-steuerrecht/unternehmen-mit-auslandsbezug',
    ],
    cta: {
      heading: 'Vorhaben vorab prüfen lassen',
      body: 'Beschreiben Sie das Vorhaben und den geplanten Zeitpunkt. Bitte noch ohne Vertragsunterlagen.',
    },
  },

  {
    slug: 'unternehmen/umstrukturierung-und-umwandlung',
    hub: 'unternehmen',
    navLabel: 'Umstrukturierung und Umwandlung',
    eyebrow: 'Umstrukturierung und Umwandlung',
    h1: 'Unternehmen verändern sich.\nSteuerliche Folgen verändern sich mit.',
    lead: 'Neue Gesellschafter, Übertragungen, Umwandlungen oder veränderte Geschäftsmodelle können weitreichende steuerliche Auswirkungen haben. Deshalb sollte die steuerliche Prüfung Teil der Planung sein – nicht erst Teil der Korrektur.',
    seo: {
      intent:
        'Unternehmen plant Rechtsformänderung, Einbringung, Anteilsübertragung oder Nachfolge und sucht steuerliche Begleitung vor der Umsetzung.',
      focus: 'Umstrukturierung Steuerberater',
      supporting: [
        'Umwandlung GmbH Steuerberater München',
        'Einbringung Betrieb Steuerberatung',
        'Anteilsübertragung Steuern München',
        'Unternehmensnachfolge Steuerberater München',
      ],
      title: 'Umstrukturierung und Umwandlung | Kanzlei Jasmina Hodzic',
      description:
        'Steuerliche Begleitung von Umwandlungen, Einbringungen, Anteilsübertragungen und Nachfolge — mit Blick auf Fristen und Folgejahre.',
      index: true,
    },
    situation: {
      heading: 'Anlässe, die uns erreichen',
      body: [
        'Aus dem Einzelunternehmen soll eine GmbH werden. Zwei Gesellschafter wollen sich trennen. Ein Kind soll Anteile übernehmen. Ein Geschäftsbereich soll verkauft, ein anderer verselbständigt werden. Eine Immobilie soll aus dem Betriebsvermögen heraus.',
        'Solche Vorhaben sind gesellschaftsrechtlich und steuerlich verbunden. Der steuerliche Teil entscheidet häufig darüber, ob eine Übertragung ohne sofortige Belastung möglich ist — und welche Fristen danach zu beachten sind.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      items: [
        'Einzelunternehmen und Personengesellschaften, die die Rechtsform wechseln möchten',
        'Gesellschafter, die Anteile übertragen, aufnehmen oder trennen wollen',
        'Unternehmen, die Geschäftsbereiche verselbständigen oder zusammenführen',
        'Familienunternehmen, die eine Nachfolge vorbereiten',
        'Unternehmen mit Sanierungs- oder Restrukturierungsbedarf',
      ],
    },
    scope: {
      heading: 'Welche Fragen geprüft werden',
      items: [
        {
          label: 'Ausgangsstruktur',
          text: 'Bestandsaufnahme der Beteiligungen, des Betriebsvermögens, stiller Reserven und bestehender Verlustpositionen.',
        },
        {
          label: 'Bewertungsfragen',
          text: 'Welche Werte sind maßgeblich, welche Nachweise werden benötigt und wo bestehen Beurteilungsspielräume.',
        },
        {
          label: 'Buchwertfortführung',
          text: 'Prüfung, ob eine Übertragung ohne sofortige Aufdeckung stiller Reserven möglich ist und welche Voraussetzungen dafür erfüllt sein müssen.',
        },
        {
          label: 'Fristen und Bindungen',
          text: 'Sperr- und Behaltensfristen, die nach der Umsetzung weiterlaufen — ihr Verstoß kann rückwirkend zu Belastungen führen.',
        },
        {
          label: 'Nebensteuern',
          text: 'Umsatzsteuerliche Folgen sowie mögliche Grunderwerbsteuer, wenn Grundstücke oder Anteile an grundbesitzenden Gesellschaften betroffen sind.',
        },
        {
          label: 'Abstimmung',
          text: 'Zusammenarbeit mit Notariat und Rechtsanwaltschaft, damit Vertragsgestaltung und steuerliche Beurteilung übereinstimmen.',
        },
      ],
    },
    needed: {
      heading: 'Welche Unterlagen benötigt werden',
      items: [
        'Gesellschaftsverträge und Handelsregisterauszüge der beteiligten Gesellschaften',
        'Jahresabschlüsse der letzten Jahre',
        'Übersicht der Beteiligungen, Anschaffungszeitpunkte und Anschaffungskosten',
        'Angaben zu Grundstücken und wesentlichen Wirtschaftsgütern',
        'Entwürfe geplanter Verträge, sofern vorhanden',
      ],
    },
    boundaries: {
      heading: 'Zusammenspiel der Beteiligten',
      body: [
        'Umwandlungen erfordern regelmäßig notarielle Beurkundung und gesellschaftsrechtliche Gestaltung. Diese Leistungen erbringen Notariat und Rechtsanwaltschaft. Die Kanzlei übernimmt die steuerliche Beurteilung und Begleitung und stimmt sich mit den Beteiligten ab.',
        'Eine bestimmte steuerliche Behandlung kann nicht zugesichert werden. Ziel ist eine belastbar begründete, dokumentierte Beurteilung — und die Kenntnis der Punkte, an denen ein Risiko verbleibt.',
      ],
    },
    faq: [
      {
        q: 'Wie früh sollte die Kanzlei einbezogen werden?',
        a: 'Vor der Vertragsgestaltung. Der steuerliche Rahmen bestimmt häufig mit, wie ein Vertrag sinnvoll aufgebaut wird — umgekehrt lässt sich ein unterzeichneter Vertrag selten steuerlich verbessern.',
      },
      {
        q: 'Kann eine Umwandlung steuerneutral erfolgen?',
        a: 'Das Umwandlungssteuerrecht sieht Fälle vor, in denen Buchwerte fortgeführt werden können. Ob die Voraussetzungen im Einzelfall erfüllt sind und welche Fristen anschließend gelten, ist Gegenstand der Prüfung.',
      },
      {
        q: 'Was passiert bei einer Nachfolge im Familienunternehmen?',
        a: 'Hier treffen Umstrukturierung und Erbschaft- oder Schenkungsteuer zusammen. Beide Ebenen sollten gemeinsam betrachtet werden, weil sich Begünstigungen und Fristen gegenseitig beeinflussen.',
      },
    ],
    related: [
      'unternehmen/steuerplanung',
      'privatpersonen/erbschaft-und-schenkung',
      'privatpersonen/vermoegensuebertragung',
    ],
    cta: {
      heading: 'Veränderung steuerlich prüfen lassen',
      body: 'Beschreiben Sie die geplante Veränderung, die beteiligten Gesellschaften und den Zeitrahmen.',
    },
  },
]
