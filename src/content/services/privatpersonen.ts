import type { HubPage, ServicePage } from '../types'

export const privatHub: HubPage = {
  slug: 'privatpersonen',
  navLabel: 'Für Privatpersonen',
  eyebrow: 'Steuerberatung für Privatpersonen',
  h1: 'Private Steuerfragen sind selten kompliziert,\nweil die Zahlen schwierig sind.',
  lead: 'Meist ist unklar, welche Angaben verlangt werden, welche Nachweise nötig sind und welche Folgen eine Entscheidung hat. Genau dort setzt die Beratung an.',
  seo: {
    intent:
      'Privatperson in oder um München sucht steuerliche Beratung für Einkommensteuer, Auslandsbezug oder eine Übertragung von Vermögen.',
    focus: 'Steuerberatung Privatpersonen München',
    supporting: [
      'Steuerberater Einkommensteuer München',
      'Steuerberater Privatpersonen Auslandsbezug',
      'Erbschaftsteuer Beratung München',
    ],
    title: 'Steuerberatung für Privatpersonen München | Jasmina Hodzic',
    description:
      'Einkommensteuer, internationale Sachverhalte, Erbschaft und Schenkung sowie Vermögensübertragung — sachlich geprüft und verständlich erklärt.',
    index: true,
  },
  intro: [
    'Private Sachverhalte werden häufig unterschätzt: Eine Wohnung wird vermietet, ein Arbeitsverhältnis endet mit einer Abfindung, ein Teil des Einkommens kommt aus dem Ausland, ein Elternteil möchte etwas übertragen. Jeder dieser Fälle hat eine eigene steuerliche Systematik.',
    'Die Beratung beginnt deshalb mit der Ausgangslage und nicht mit dem Formular. Erst wenn feststeht, was tatsächlich vorliegt, lässt sich sagen, welche Erklärungen abzugeben sind und welche Nachweise gebraucht werden.',
  ],
  order: [
    'privatpersonen/einkommensteuer',
    'privatpersonen/internationaler-sachverhalt',
    'privatpersonen/erbschaft-und-schenkung',
    'privatpersonen/vermoegensuebertragung',
  ],
  closing: {
    heading: 'Unsicher, ob Ihr Fall dazugehört?',
    body: 'Schildern Sie in wenigen Sätzen, worum es geht. Wenn ein anderer Weg sinnvoller ist, erfahren Sie das — auch dann, wenn es kein Mandat wird.',
  },
}

export const privatServices: ServicePage[] = [
  {
    slug: 'privatpersonen/einkommensteuer',
    hub: 'privatpersonen',
    navLabel: 'Einkommensteuer',
    eyebrow: 'Einkommensteuer',
    h1: 'Eine Steuererklärung ist eine Darstellung\nIhres Jahres in Zahlen.',
    lead: 'Damit sie richtig ist, muss sie vollständig sein. Und damit sie nachvollziehbar bleibt, sollte klar sein, warum welche Angabe gemacht wurde — auch später, wenn das Finanzamt nachfragt.',
    seo: {
      intent:
        'Privatperson braucht Hilfe bei der Einkommensteuererklärung, insbesondere bei mehreren Einkunftsarten, Vermietung, Abfindung oder Nachfragen des Finanzamts.',
      focus: 'Steuerberater Einkommensteuer München',
      supporting: [
        'Einkommensteuererklärung München Steuerberater',
        'Vermietung Steuererklärung München',
        'Abfindung Steuer Beratung München',
        'Steuerbescheid prüfen München',
      ],
      title: 'Einkommensteuererklärung München | Jasmina Hodzic',
      description:
        'Einkommensteuererklärung für Privatpersonen in München: mehrere Einkunftsarten, Vermietung, Abfindung, Bescheidprüfung und Einspruch.',
      index: true,
      // Hinweis: Ob und in welchem Umfang private Einkommensteuermandate
      // angenommen werden, ist noch zu bestätigen (siehe confirmations).
    },
    situation: {
      heading: 'Wann eine Beratung sinnvoll ist',
      body: [
        'Es gibt Jahre, in denen eine Erklärung unkompliziert ist. Und es gibt Jahre, in denen sich etwas verändert: eine Abfindung, der Verkauf einer Immobilie, der Beginn einer Vermietung, Einkünfte aus dem Ausland, eine Erbschaft, ein Wechsel des Wohnsitzes, eine Selbständigkeit neben dem Angestelltenverhältnis.',
        'Solche Veränderungen verschieben nicht nur Beträge. Sie können die Art der Besteuerung ändern und zusätzliche Erklärungspflichten auslösen.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      intro:
        'Der Schwerpunkt liegt auf Sachverhalten, bei denen mehr als nur Lohneinkünfte zu beurteilen sind.',
      items: [
        'Personen mit mehreren Einkunftsarten, etwa Anstellung und Vermietung',
        'Vermieterinnen und Vermieter, auch bei Erwerb, Modernisierung oder Verkauf',
        'Personen mit Abfindung oder anderen einmaligen, hohen Zahlungen',
        'Personen mit Einkünften oder Vermögen im Ausland',
        'Personen, die einen Bescheid prüfen lassen oder auf eine Nachfrage des Finanzamts reagieren müssen',
        'Personen mit rückständigen Erklärungen mehrerer Jahre',
      ],
    },
    scope: {
      heading: 'Welche Aufgaben übernommen werden',
      items: [
        {
          label: 'Sachverhalt aufnehmen',
          text: 'Klärung, welche Einkünfte vorliegen, welche Erklärungspflichten bestehen und welche Nachweise dafür notwendig sind.',
        },
        {
          label: 'Erklärung erstellen',
          text: 'Erstellung und elektronische Übermittlung der Einkommensteuererklärung mit den erforderlichen Anlagen.',
        },
        {
          label: 'Vermietung und Verkauf',
          text: 'Ermittlung der Einkünfte aus Vermietung, Abgrenzung von Erhaltungsaufwand und Herstellungskosten sowie Prüfung der Fristen bei einem Verkauf.',
        },
        {
          label: 'Bescheid prüfen',
          text: 'Abgleich des Bescheids mit der Erklärung. Weicht er ab, wird die Ursache geklärt und die Einspruchsfrist beachtet.',
        },
        {
          label: 'Kommunikation mit dem Finanzamt',
          text: 'Beantwortung von Rückfragen, Nachreichen von Nachweisen und Vertretung im Einspruchsverfahren im Rahmen des Mandats.',
        },
      ],
    },
    needed: {
      heading: 'Welche Unterlagen benötigt werden',
      intro:
        'Bitte senden Sie diese Unterlagen nicht mit der ersten Anfrage. Nach der ersten Abstimmung erhalten Sie Hinweise zur sicheren Übermittlung.',
      items: [
        'Lohnsteuerbescheinigungen und Bescheide über Lohnersatzleistungen',
        'Nachweise zu Werbungskosten und Sonderausgaben',
        'bei Vermietung: Mietverträge, Nebenkostenabrechnungen, Handwerkerrechnungen, Darlehensverträge, Kaufvertrag',
        'Kapitalerträge, insbesondere Steuerbescheinigungen und Angaben zu ausländischen Depots',
        'bei Auslandsbezug: Nachweise über Einkünfte und im Ausland gezahlte Steuern',
        'Steuerbescheid und Steuererklärung des Vorjahres',
      ],
    },
    process: {
      heading: 'Wie der Ablauf aussieht',
      steps: [
        {
          label: 'Erstes Gespräch',
          text: 'Klärung des Sachverhalts und des Umfangs. Danach wissen Sie, was benötigt wird und was die Bearbeitung umfasst.',
        },
        {
          label: 'Unterlagen',
          text: 'Übermittlung der Unterlagen auf dem vereinbarten, geschützten Weg. Fehlt etwas, erhalten Sie eine konkrete Liste.',
        },
        {
          label: 'Erstellung und Rückfragen',
          text: 'Bearbeitung, Rückfragen zu offenen Punkten und Durchsprache des Ergebnisses vor der Übermittlung.',
        },
        {
          label: 'Bescheid',
          text: 'Nach Erhalt wird der Bescheid geprüft. Sie erfahren, ob er der Erklärung entspricht und ob eine Reaktion nötig ist.',
        },
      ],
    },
    boundaries: {
      heading: 'Was diese Seite nicht ist',
      body: [
        'Die Angaben auf dieser Seite beschreiben den Ablauf einer Beratung. Sie sind keine steuerliche Beratung für Ihren Einzelfall und können eine solche nicht ersetzen. Eine Beurteilung ist erst auf Grundlage des konkreten Sachverhalts möglich.',
      ],
    },
    faq: [
      {
        q: 'Bis wann muss die Steuererklärung abgegeben werden?',
        a: 'Für steuerlich beratene Personen gilt eine verlängerte Abgabefrist. Die Fristen wurden in den vergangenen Jahren mehrfach gesetzlich angepasst. Welche Frist für Ihr Steuerjahr gilt, wird zu Beginn der Zusammenarbeit konkret genannt.',
      },
      {
        q: 'Können mehrere Jahre nachgeholt werden?',
        a: 'Ja, rückständige Erklärungen können aufgearbeitet werden. Zuerst wird geklärt, welcher Stand beim Finanzamt vorliegt — etwa Erinnerungen, Schätzungen oder festgesetzte Verspätungszuschläge.',
      },
      {
        q: 'Lohnt sich die Beratung finanziell?',
        a: 'Das lässt sich vorab nicht seriös beziffern, und es wird kein Ergebnis versprochen. Sinnvoll ist eine Beratung vor allem dann, wenn der Sachverhalt Beurteilungsfragen enthält oder mehrere Einkunftsarten betroffen sind.',
      },
      {
        q: 'Kann ich meine Unterlagen über das Kontaktformular senden?',
        a: 'Nein. Bitte übermitteln Sie über das Formular keine Steuerbescheide, Steuer-Identifikationsnummern oder anderen sensiblen Unterlagen. Nach der ersten Abstimmung erhalten Sie einen geschützten Übermittlungsweg.',
      },
    ],
    related: [
      'privatpersonen/internationaler-sachverhalt',
      'privatpersonen/erbschaft-und-schenkung',
      'digitale-zusammenarbeit',
    ],
    cta: {
      heading: 'Private Steuerfrage schildern',
      body: 'Beschreiben Sie kurz, was sich im betreffenden Jahr verändert hat. Bitte ohne Anhänge und ohne Steuer-Identifikationsnummer.',
    },
  },

  {
    slug: 'privatpersonen/internationaler-sachverhalt',
    hub: 'privatpersonen',
    navLabel: 'Internationaler Sachverhalt',
    eyebrow: 'Internationaler Sachverhalt',
    h1: 'Wenn Wohnsitz, Arbeit und Vermögen\nnicht im selben Land liegen.',
    lead: 'Sobald mehrere Staaten beteiligt sind, ist die erste Frage nicht die Höhe der Steuer, sondern wer besteuern darf — und welche Angaben in welchem Land verlangt werden.',
    seo: {
      intent:
        'Privatperson mit Wohnsitz, Einkünften oder Vermögen in mehreren Staaten will die eigene steuerliche Situation in Deutschland klären.',
      focus: 'Steuerberater internationales Steuerrecht Privatpersonen München',
      supporting: [
        'Auslandseinkünfte Steuererklärung München',
        'Wohnsitz Ausland Steuerpflicht Deutschland',
        'Doppelbesteuerung Privatperson Beratung',
        'Wegzug Deutschland Steuer Beratung',
      ],
      title: 'Internationale Steuerfragen privat | Jasmina Hodzic',
      description:
        'Wohnsitz, Auslandseinkünfte, Zuzug und Wegzug: steuerliche Einordnung grenzüberschreitender privater Sachverhalte in München.',
      index: true,
    },
    situation: {
      heading: 'Konstellationen, die regelmäßig vorkommen',
      body: [
        'Eine Person wohnt in Deutschland und besitzt eine vermietete Wohnung im Ausland. Jemand arbeitet für ein deutsches Unternehmen, lebt aber teilweise im Ausland. Eine Familie zieht nach Deutschland und hat weiterhin Konten und Einkünfte im Herkunftsland. Ein Erbe lebt im Ausland, der Nachlass liegt in Deutschland.',
        'In jedem dieser Fälle ist zuerst zu klären, wo eine unbeschränkte Steuerpflicht besteht und welchem Staat ein Abkommen das Besteuerungsrecht zuweist. Erst danach lässt sich sagen, was zu erklären ist.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      items: [
        'Personen mit Wohnsitz in Deutschland und Einkünften oder Vermögen im Ausland',
        'Personen mit Wohnsitz im Ausland und Einkünften oder Immobilien in Deutschland',
        'Zuzug nach Deutschland oder Wegzug aus Deutschland',
        'Personen mit doppeltem Wohnsitz oder häufig wechselndem Aufenthalt',
        'Grenzgänger und Beschäftigte mit Tätigkeit in mehreren Staaten',
        'Erben und Beschenkte mit Auslandsberührung',
      ],
    },
    scope: {
      heading: 'Welche Fragen geklärt werden',
      items: [
        {
          label: 'Steuerpflicht',
          text: 'Feststellung, ob in Deutschland eine unbeschränkte oder beschränkte Steuerpflicht besteht — abhängig von Wohnsitz und gewöhnlichem Aufenthalt.',
        },
        {
          label: 'Ansässigkeit nach Abkommen',
          text: 'Bei Wohnsitzen in mehreren Staaten entscheidet das jeweilige Doppelbesteuerungsabkommen, welcher Staat als Ansässigkeitsstaat gilt.',
        },
        {
          label: 'Zuordnung der Einkünfte',
          text: 'Prüfung, welcher Staat welche Einkünfte besteuern darf und wie die Doppelbesteuerung vermieden wird — durch Freistellung oder durch Anrechnung.',
        },
        {
          label: 'Erklärungs- und Meldepflichten',
          text: 'Welche Erklärungen in Deutschland abzugeben sind und welche Angaben zu ausländischen Konten, Beteiligungen oder Gesellschaften verlangt werden.',
        },
        {
          label: 'Zuzug und Wegzug',
          text: 'Steuerliche Folgen eines Wohnsitzwechsels, einschließlich der Frage, welche Sachverhalte vor dem Umzug geprüft werden sollten.',
        },
      ],
    },
    needed: {
      heading: 'Welche Angaben benötigt werden',
      items: [
        'Wohnsitze der letzten Jahre mit Zeiträumen sowie Aufenthaltstage je Staat',
        'Art und Herkunft der Einkünfte, getrennt nach Staaten',
        'ausländische Steuerbescheide und Nachweise gezahlter Steuern',
        'Angaben zu ausländischen Immobilien, Konten, Depots und Beteiligungen',
        'Arbeitsvertrag mit Angaben zum Tätigkeitsort, bei Entsendung die Entsendevereinbarung',
      ],
    },
    boundaries: {
      heading: 'Grenzen der Beratung',
      body: [
        'Die Beratung umfasst die steuerliche Beurteilung nach deutschem Recht und nach den anwendbaren Abkommen. Sie umfasst keine Beratung im ausländischen Steuerrecht. Wo eine Beurteilung nach ausländischem Recht erforderlich ist, wird das benannt; die Zusammenarbeit mit einer dortigen Beratung ist möglich.',
      ],
    },
    faq: [
      {
        q: 'Ich lebe im Ausland und habe eine Wohnung in Deutschland vermietet. Muss ich hier eine Erklärung abgeben?',
        a: 'Einkünfte aus der Vermietung einer in Deutschland gelegenen Immobilie unterliegen regelmäßig der deutschen Besteuerung, auch wenn der Wohnsitz im Ausland liegt. Der genaue Umfang der Erklärungspflicht hängt vom Einzelfall ab und wird zu Beginn geklärt.',
      },
      {
        q: 'Was bedeutet die 183-Tage-Regelung?',
        a: 'Viele Doppelbesteuerungsabkommen enthalten für Arbeitnehmer eine Regelung, die unter anderem auf die Aufenthaltsdauer abstellt. Sie ist jedoch nur ein Kriterium neben weiteren — etwa danach, wer den Arbeitslohn wirtschaftlich trägt. Die Regelung lässt sich nicht isoliert anwenden.',
      },
      {
        q: 'Muss ich ausländische Konten in Deutschland angeben?',
        a: 'Für Personen mit unbeschränkter Steuerpflicht in Deutschland sind ausländische Kapitalerträge grundsätzlich erklärungspflichtig. Zusätzlich bestehen für bestimmte Beteiligungen an ausländischen Gesellschaften eigene Anzeigepflichten. Was in Ihrem Fall gilt, wird anhand der konkreten Angaben geprüft.',
      },
    ],
    related: [
      'internationales-steuerrecht/doppelbesteuerungsabkommen',
      'internationales-steuerrecht/international-mobile-personen',
      'privatpersonen/einkommensteuer',
    ],
    cta: {
      heading: 'Internationalen Sachverhalt einordnen lassen',
      body: 'Nennen Sie die beteiligten Staaten, Ihren Wohnsitz und die Art der Einkünfte. Das genügt für eine erste Einordnung.',
    },
  },

  {
    slug: 'privatpersonen/erbschaft-und-schenkung',
    hub: 'privatpersonen',
    navLabel: 'Erbschaft und Schenkung',
    eyebrow: 'Erbschaft und Schenkung',
    h1: 'Vermögen übertragen.\nEntscheidungen rechtzeitig vorbereiten.',
    lead: 'Bei einer Schenkung oder Nachfolge treffen steuerliche, persönliche und häufig unternehmerische Fragen aufeinander. Je früher die Ausgangssituation bekannt ist, desto mehr Zeit bleibt, mögliche Gestaltungen sorgfältig zu prüfen.',
    seo: {
      intent:
        'Person hat geerbt oder plant eine Schenkung und sucht steuerliche Beratung zu Anzeigepflichten, Bewertung, Freibeträgen und Fristen.',
      focus: 'Erbschaftsteuer Steuerberater München',
      supporting: [
        'Schenkungsteuer Beratung München',
        'Erbschaftsteuererklärung Steuerberater München',
        'Freibeträge Schenkung Beratung',
        'Immobilie erben Steuer München',
      ],
      title: 'Erbschaft und Schenkung München | Jasmina Hodzic',
      description:
        'Erbschaft- und Schenkungsteuer in München: Anzeigepflichten, Bewertung, Freibeträge, Erklärungen und die frühzeitige Vorbereitung von Übertragungen.',
      index: true,
    },
    situation: {
      heading: 'Zwei Ausgangslagen, zwei Zeithorizonte',
      body: [
        'Im Erbfall steht der Sachverhalt fest. Es gilt, ihn richtig zu erfassen: Wer erbt in welcher Höhe, welche Werte sind maßgeblich, welche Anzeige- und Erklärungspflichten laufen, und welche Fristen sind bereits angelaufen.',
        'Bei einer geplanten Schenkung ist es umgekehrt. Hier besteht Gestaltungsraum — bei der Reihenfolge, beim Zeitpunkt, beim Umfang und bei der Frage, ob Rechte zurückbehalten werden. Dieser Raum verkleinert sich, sobald übertragen ist.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      items: [
        'Erben und Miterben, die eine Erbschaftsteuererklärung abgeben müssen',
        'Eltern und Großeltern, die zu Lebzeiten übertragen möchten',
        'Familien mit Immobilienvermögen, auch bei mehreren Objekten',
        'Unternehmerfamilien, bei denen Betriebsvermögen betroffen ist',
        'Beteiligte mit Auslandsberührung — Wohnsitz, Erblasser oder Vermögen im Ausland',
        'Erbengemeinschaften, die eine Auseinandersetzung vorbereiten',
      ],
    },
    scope: {
      heading: 'Welche Aufgaben übernommen werden',
      items: [
        {
          label: 'Anzeige und Fristen',
          text: 'Klärung, welche Anzeigepflichten bestehen und in welcher Frist sie zu erfüllen sind. Diese Pflicht besteht unabhängig davon, ob am Ende Steuer anfällt.',
        },
        {
          label: 'Bewertung',
          text: 'Ermittlung der steuerlich maßgeblichen Werte — insbesondere bei Grundstücken, Betriebsvermögen und Anteilen an Gesellschaften.',
        },
        {
          label: 'Freibeträge und Steuerklassen',
          text: 'Prüfung der persönlichen Freibeträge nach Verwandtschaftsverhältnis sowie der Steuerklasse und der Frage, ob Vorschenkungen zu berücksichtigen sind.',
        },
        {
          label: 'Begünstigungen',
          text: 'Prüfung möglicher Begünstigungen, etwa für Betriebsvermögen oder selbst genutzten Wohnraum, einschließlich der daran gebundenen Voraussetzungen und Nachbehaltensfristen.',
        },
        {
          label: 'Erklärungen',
          text: 'Erstellung der Erbschaft- oder Schenkungsteuererklärung sowie der erforderlichen Feststellungserklärungen zur Wertermittlung.',
        },
        {
          label: 'Gestaltung vorab',
          text: 'Bei geplanten Übertragungen: Prüfung von Varianten hinsichtlich Zeitpunkt, Umfang und Ausgestaltung, etwa mit vorbehaltenen Rechten.',
        },
      ],
    },
    needed: {
      heading: 'Welche Unterlagen benötigt werden',
      items: [
        'Testament, Erbvertrag oder Erbschein, sofern vorhanden',
        'Verzeichnis des Vermögens und der Schulden zum Zeitpunkt des Erwerbs',
        'Grundbuchauszüge und Angaben zu den Grundstücken, bei vermieteten Objekten die Mietverträge',
        'Unterlagen zu Betriebsvermögen und Beteiligungen, einschließlich Jahresabschlüssen',
        'Nachweise über Vorschenkungen der letzten zehn Jahre',
        'bei Auslandsbezug: Angaben zu ausländischem Vermögen und dortiger Besteuerung',
      ],
    },
    decisions: {
      heading: 'Was frühzeitig besprochen werden sollte',
      items: [
        'ob eine Übertragung in mehreren Schritten sinnvoll ist, weil Freibeträge nach zehn Jahren erneut zur Verfügung stehen',
        'ob Rechte zurückbehalten werden sollen und welche steuerliche Wirkung das hat',
        'wie Immobilien bewertet werden und welche Nachweise die Bewertung stützen',
        'ob Betriebsvermögen begünstigt übertragen werden kann und welche Fristen danach laufen',
        'wie eine Erbengemeinschaft auseinandergesetzt werden kann, ohne zusätzliche Steuern auszulösen',
        'ob Liquidität für eine mögliche Steuerzahlung vorhanden ist',
      ],
    },
    boundaries: {
      heading: 'Abgrenzung zur rechtlichen Gestaltung',
      body: [
        'Testamente, Erbverträge, Schenkungsverträge und Regelungen zum Pflichtteil sind rechtliche Gestaltung und gehören zur Rechtsanwaltschaft und zum Notariat. Die Kanzlei beurteilt die steuerlichen Folgen und stimmt sich mit den Beteiligten ab, damit die rechtliche Gestaltung und die steuerliche Beurteilung zusammenpassen.',
      ],
    },
    faq: [
      {
        q: 'Muss ich eine Erbschaft anzeigen, wenn keine Steuer anfällt?',
        a: 'Die Anzeigepflicht gegenüber dem Finanzamt besteht grundsätzlich unabhängig davon, ob am Ende Erbschaftsteuer festzusetzen ist. Ob und in welcher Form sie in Ihrem Fall besteht, wird zu Beginn geklärt.',
      },
      {
        q: 'Wie oft können Freibeträge genutzt werden?',
        a: 'Die persönlichen Freibeträge stehen nach Ablauf von zehn Jahren erneut zur Verfügung. Innerhalb dieses Zeitraums werden mehrere Erwerbe von derselben Person zusammengerechnet. Das ist der Grund, weshalb der Zeitpunkt einer Schenkung erhebliche Bedeutung hat.',
      },
      {
        q: 'Wie wird eine Immobilie bewertet?',
        a: 'Nach den Regeln des Bewertungsgesetzes, wobei je nach Objektart unterschiedliche Verfahren gelten. Weicht der so ermittelte Wert erkennbar vom tatsächlichen Wert ab, kann ein Nachweis in Betracht kommen. Ob das sinnvoll ist, wird im Einzelfall geprüft.',
      },
      {
        q: 'Was gilt, wenn Erblasser oder Vermögen im Ausland sind?',
        a: 'Dann ist zusätzlich zu prüfen, welcher Staat besteuern darf und ob eine Anrechnung ausländischer Steuer möglich ist. Für die Erbschaftsteuer bestehen deutlich weniger Doppelbesteuerungsabkommen als für die Einkommensteuer, weshalb dieser Punkt früh geklärt werden sollte.',
      },
    ],
    related: [
      'privatpersonen/vermoegensuebertragung',
      'unternehmen/umstrukturierung-und-umwandlung',
      'privatpersonen/internationaler-sachverhalt',
    ],
    cta: {
      heading: 'Erbschaft oder Schenkung besprechen',
      body: 'Nennen Sie das Verwandtschaftsverhältnis, die Art des Vermögens und ob ein Erbfall eingetreten ist oder eine Übertragung geplant ist.',
    },
  },

  {
    slug: 'privatpersonen/vermoegensuebertragung',
    hub: 'privatpersonen',
    navLabel: 'Vermögensübertragung',
    eyebrow: 'Vermögensübertragung',
    h1: 'Übertragen ist eine Entscheidung.\nWann und wie übertragen wird, ist eine zweite.',
    lead: 'Wer Vermögen zu Lebzeiten weitergibt, entscheidet nicht nur über das Ob. Zeitpunkt, Umfang, Reihenfolge und die Frage, welche Rechte zurückbehalten werden, wirken steuerlich und persönlich weiter.',
    seo: {
      intent:
        'Person möchte Immobilien, Beteiligungen oder anderes Vermögen zu Lebzeiten übertragen und die steuerlichen Folgen vorher verstehen.',
      focus: 'Vermögensübertragung Steuerberatung München',
      supporting: [
        'vorweggenommene Erbfolge Steuerberater München',
        'Immobilie übertragen Steuer München',
        'Nießbrauch Schenkung Steuer',
        'Vermögensnachfolge Beratung München',
      ],
      title: 'Vermögensübertragung zu Lebzeiten | Kanzlei Jasmina Hodzic',
      description:
        'Übertragung von Immobilien, Beteiligungen und Vermögen zu Lebzeiten — steuerliche Folgen, Zeitpunkte und Gestaltungsräume vorab prüfen.',
      index: true,
    },
    situation: {
      heading: 'Warum der Zeitpunkt so viel bewirkt',
      body: [
        'Eine Übertragung, die über mehrere Jahre verteilt wird, hat eine andere steuerliche Wirkung als eine einmalige. Wird ein Nutzungsrecht zurückbehalten, verändert das den steuerlichen Wert. Und wird eine Immobilie übertragen, die noch nicht lange gehalten wird, kann zusätzlich eine Besteuerung des Veräußerungsvorgangs in Betracht kommen.',
        'Deshalb ist die zentrale Frage nicht, ob eine Übertragung möglich ist, sondern in welcher Form sie zu den Zielen der Familie passt — und was sie an Bindung für die kommenden Jahre bedeutet.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      items: [
        'Eltern, die Immobilien oder Kapital an Kinder übertragen möchten',
        'Familien mit mehreren Objekten oder mehreren Begünstigten',
        'Gesellschafter, die Anteile an die nächste Generation weitergeben',
        'Personen, die eine Übertragung mit einem Nutzungs- oder Wohnrecht verbinden möchten',
        'Familien, die eine Übertragung über mehrere Jahre planen',
      ],
    },
    scope: {
      heading: 'Welche Punkte geprüft werden',
      items: [
        {
          label: 'Bestandsaufnahme',
          text: 'Welches Vermögen ist vorhanden, wie ist es entstanden, wie lange wird es gehalten und welche Verbindlichkeiten sind damit verknüpft.',
        },
        {
          label: 'Steuerarten sortieren',
          text: 'Eine Übertragung kann Schenkungsteuer auslösen, aber auch einkommensteuerliche Folgen und Grunderwerbsteuer betreffen. Diese Ebenen werden getrennt beurteilt.',
        },
        {
          label: 'Vorbehaltene Rechte',
          text: 'Wirkung von Nießbrauch, Wohnrecht oder Rückforderungsrechten auf den steuerlichen Wert und auf die laufende Besteuerung der Erträge.',
        },
        {
          label: 'Zeitliche Verteilung',
          text: 'Prüfung, ob eine Übertragung in Schritten sinnvoll ist, und welche Zehnjahresfristen dabei zu beachten sind.',
        },
        {
          label: 'Folgen für die Beteiligten',
          text: 'Was bedeutet die Übertragung für die laufende Besteuerung der Übernehmenden — etwa bei Mieteinkünften oder späterem Verkauf.',
        },
      ],
    },
    boundaries: {
      heading: 'Was außerhalb der steuerlichen Beratung liegt',
      body: [
        'Die vertragliche Gestaltung, die Absicherung im Grundbuch, Pflichtteilsfragen und familienrechtliche Regelungen sind Rechtsberatung. Sie erfolgen durch Rechtsanwaltschaft und Notariat. Beide Ebenen sollten aufeinander abgestimmt werden, weil eine steuerlich sinnvolle Lösung rechtlich umsetzbar sein muss — und umgekehrt.',
      ],
    },
    faq: [
      {
        q: 'Ist eine Übertragung mit Nießbrauch steuerlich günstiger?',
        a: 'Ein vorbehaltener Nießbrauch mindert den Wert des übertragenen Vermögens für Zwecke der Schenkungsteuer. Gleichzeitig verändert er die Zuordnung der laufenden Einkünfte und die Verfügungsmöglichkeiten. Ob er im Einzelfall sinnvoll ist, hängt von den Zielen und der Vermögensart ab.',
      },
      {
        q: 'Kann eine Übertragung rückgängig gemacht werden?',
        a: 'Zivilrechtlich sind Rückforderungsrechte gestaltbar. Steuerlich sind die Folgen einer Rückübertragung eigenständig zu beurteilen und nicht in jedem Fall neutral. Solche Klauseln sollten deshalb vor der Übertragung besprochen werden.',
      },
      {
        q: 'Was ist bei Beteiligungen an Unternehmen zu beachten?',
        a: 'Hier greifen Vermögensübertragung und Unternehmensnachfolge ineinander. Begünstigungen für Betriebsvermögen sind an Voraussetzungen und Fristen gebunden, die nach der Übertragung weiterlaufen. Beides wird gemeinsam mit dem Bereich Umstrukturierung betrachtet.',
      },
    ],
    related: [
      'privatpersonen/erbschaft-und-schenkung',
      'unternehmen/umstrukturierung-und-umwandlung',
      'unternehmen/steuerplanung',
    ],
    cta: {
      heading: 'Übertragung vorbereiten',
      body: 'Beschreiben Sie, was übertragen werden soll, an wen und in welchem Zeitraum. Verträge sind für die erste Anfrage nicht erforderlich.',
    },
  },
]
