import { practice } from './site'

/**
 * Rechtstexte.
 *
 * WICHTIG: Diese Texte sind fachlich strukturiert und vollständig aufgebaut,
 * ersetzen aber keine rechtliche Prüfung. Vor Veröffentlichung müssen sie von
 * einer qualifizierten Stelle geprüft werden — siehe
 * docs/09-legal-review-checklist.md.
 *
 * Felder, die noch nicht bestätigt sind, stehen in `pending`. Sie werden im
 * Impressum als offene Pflichtangabe ausgewiesen und über
 * `npm run launch:check` als Startblocker gemeldet, damit die Seite nicht mit
 * unvollständigen Pflichtangaben online geht.
 */

export const impressum = {
  h1: 'Impressum',
  lead: 'Angaben gemäß § 5 Digitale-Dienste-Gesetz (DDG) sowie berufsrechtliche Informationen.',

  provider: {
    heading: 'Anbieter',
    lines: [
      practice.legalName,
      'Inhaberin: Jasmina Hodzic, Steuerberaterin',
      practice.address.street,
      `${practice.address.postalCode} ${practice.address.city}`,
      practice.address.countryName,
    ],
  },

  contact: {
    heading: 'Kontakt',
    phone: practice.phone.display,
    email: practice.email.general,
    note: 'Bitte übermitteln Sie per E-Mail keine vertraulichen Steuerunterlagen.',
  },

  responsible: {
    heading: 'Verantwortlich für den Inhalt',
    lines: [
      'Jasmina Hodzic, Steuerberaterin',
      practice.address.street,
      `${practice.address.postalCode} ${practice.address.city}`,
    ],
  },

  profession: {
    heading: 'Berufsbezeichnung und berufsrechtliche Regelungen',
    body: [
      'Die Berufsbezeichnung lautet „Steuerberaterin“. Sie wurde in der Bundesrepublik Deutschland verliehen.',
      'Für die Berufsausübung gelten insbesondere folgende Regelungen:',
    ],
    rules: [
      'Steuerberatungsgesetz (StBerG)',
      'Durchführungsverordnung zum Steuerberatungsgesetz (DVStB)',
      'Berufsordnung der Bundessteuerberaterkammer (BOStB)',
      'Steuerberatervergütungsverordnung (StBVV)',
    ],
    rulesNote:
      'Die Regelungen sind über die Internetseiten der Bundessteuerberaterkammer sowie der zuständigen Steuerberaterkammer einsehbar.',
  },

  /**
   * Pflichtangaben, die vor dem Start bestätigt und eingesetzt werden müssen.
   * Solange `value` leer ist, wird die Angabe als offen gekennzeichnet.
   */
  pending: [
    {
      key: 'chamber' as const,
      label: 'Zuständige Kammer',
      value: '',
      hint: 'Name und Anschrift der zuständigen Steuerberaterkammer, bei der die Bestellung erfolgt ist.',
    },
    {
      key: 'chamberSupervision' as const,
      label: 'Zuständige Aufsichtsbehörde',
      value: '',
      hint: 'In der Regel die zuständige Steuerberaterkammer als Berufsaufsicht.',
    },
    {
      key: 'professionalIndemnity' as const,
      label: 'Berufshaftpflichtversicherung',
      value: '',
      hint: 'Name und Anschrift des Versicherers sowie räumlicher Geltungsbereich des Versicherungsschutzes (Angabe nach § 2 DL-InfoV).',
    },
    {
      key: 'vatId' as const,
      label: 'Umsatzsteuer-Identifikationsnummer',
      value: '',
      hint: 'Sofern vorhanden, Angabe nach § 27a UStG.',
    },
  ],

  disputeResolution: {
    heading: 'Verbraucherstreitbeilegung',
    body: [
      'Die Kanzlei ist nicht verpflichtet und nicht bereit, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.',
      'Für Streitigkeiten aus einem Mandatsverhältnis kann außerdem die zuständige Steuerberaterkammer um Vermittlung ersucht werden.',
    ],
    reviewNote:
      'Diese Angabe ist vor Veröffentlichung zu prüfen und an die tatsächliche Bereitschaft anzupassen.',
  },

  liability: {
    heading: 'Haftung für Inhalte und Links',
    body: [
      'Die Inhalte dieser Website werden mit Sorgfalt erstellt. Sie dienen der allgemeinen Information und stellen keine steuerliche Beratung im Einzelfall dar. Eine Haftung für Entscheidungen, die allein auf Grundlage dieser Inhalte getroffen werden, wird nicht übernommen.',
      'Für Inhalte externer Links sind die jeweiligen Anbieter verantwortlich. Zum Zeitpunkt der Verlinkung waren keine Rechtsverstöße erkennbar. Eine dauerhafte inhaltliche Kontrolle verlinkter Seiten ist ohne konkrete Anhaltspunkte nicht zumutbar.',
    ],
  },

  copyright: {
    heading: 'Urheberrecht',
    body: [
      'Die auf dieser Website veröffentlichten Inhalte, Texte und Gestaltungselemente sind urheberrechtlich geschützt. Eine Verwendung außerhalb der gesetzlich zugelassenen Fälle bedarf der vorherigen schriftlichen Zustimmung.',
      'Die verwendeten Schriften Source Serif 4 und Manrope stehen unter der SIL Open Font License 1.1. Die Lizenztexte sind auf dieser Website hinterlegt.',
    ],
  },

  seo: {
    intent: 'Nutzer oder Behörde sucht die Pflichtangaben des Anbieters.',
    focus: 'Impressum Kanzlei Jasmina Hodzic',
    supporting: [],
    title: 'Impressum | Kanzlei Jasmina Hodzic',
    description:
      'Pflichtangaben nach § 5 DDG sowie berufsrechtliche Informationen der Kanzlei Jasmina Hodzic, Steuerberaterin in München.',
    index: true,
  },
} as const

export const datenschutz = {
  h1: 'Datenschutzerklärung',
  lead: 'Diese Erklärung beschreibt, welche personenbezogenen Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden.',
  summary: {
    heading: 'Das Wichtigste zuerst',
    items: [
      'Diese Website lädt keine Inhalte von Drittanbietern. Schriften, Bilder und Skripte kommen ausschließlich von diesem Server.',
      'Es sind keine Karten-, Social-Media- oder Video-Einbettungen aktiv. Es gibt keinen Tag-Manager und kein Meta-Pixel.',
      'Ohne Ihre Einwilligung findet keine Analyse Ihres Nutzungsverhaltens statt.',
      'Das Kontaktformular nimmt bewusst keine Dateianhänge an, damit keine vertraulichen Unterlagen über einen ungesicherten Weg übermittelt werden.',
    ],
  },
  controller: {
    heading: 'Verantwortliche Stelle',
    lines: [
      practice.legalName,
      'Jasmina Hodzic, Steuerberaterin',
      practice.address.street,
      `${practice.address.postalCode} ${practice.address.city}`,
      practice.phone.display,
      practice.email.general,
    ],
  },
  sections: [
    {
      heading: 'Aufruf der Website und Server-Logdateien',
      body: [
        'Beim Aufruf dieser Website übermittelt Ihr Browser technisch notwendige Daten an den Server. Dazu gehören die IP-Adresse, Datum und Uhrzeit des Zugriffs, die aufgerufene Adresse, der verwendete Browser und das Betriebssystem sowie die übertragene Datenmenge.',
        'Diese Verarbeitung ist erforderlich, um die Website auszuliefern und deren Betrieb sowie Sicherheit zu gewährleisten. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Die Speicherdauer der Logdateien ist auf das für diese Zwecke notwendige Maß begrenzt.',
      ],
      pendingNote:
        'Die konkrete Speicherdauer sowie Name und Anschrift des Hosting-Dienstleisters sind vor Veröffentlichung einzusetzen; für die Auftragsverarbeitung ist ein Vertrag nach Art. 28 DSGVO erforderlich.',
    },
    {
      heading: 'Kontaktformular und Kontaktaufnahme',
      body: [
        'Wenn Sie das Kontaktformular nutzen, werden die von Ihnen eingegebenen Angaben verarbeitet, um Ihre Anfrage zu bearbeiten. Pflichtangaben sind Name, E-Mail-Adresse, Art des Anliegens und die Beschreibung. Weitere Angaben sind freiwillig.',
        'Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, soweit die Anfrage auf den Abschluss oder die Durchführung eines Mandats gerichtet ist, im Übrigen Art. 6 Abs. 1 lit. f DSGVO.',
        'Zum Schutz vor automatisierten Einsendungen wird geprüft, ob ein für Menschen unsichtbares Feld ausgefüllt wurde und wie schnell das Formular abgesendet wurde. Zusätzlich wird die Anzahl der Absendungen pro IP-Adresse begrenzt. Dabei wird die IP-Adresse ausschließlich in gekürzter, nicht rückführbarer Form verarbeitet.',
        'Bitte übermitteln Sie über das Formular keine Steuerbescheide, Steuer-Identifikationsnummern oder anderen sensiblen Unterlagen. Das Formular weist Eingaben zurück, die eine solche Angabe erkennbar enthalten.',
        'Angaben aus Anfragen, die nicht zu einem Mandat führen, werden gelöscht, sobald sie nicht mehr benötigt werden. Führt die Anfrage zu einem Mandat, gelten die steuerlichen und berufsrechtlichen Aufbewahrungspflichten.',
      ],
    },
    {
      heading: 'Schriften und Gestaltung',
      body: [
        'Die verwendeten Schriften werden von diesem Server geladen. Es besteht keine Verbindung zu Google Fonts oder einem anderen Schriftdienst. Beim Aufruf der Website wird daher keine Verbindung zu Dritten aufgebaut.',
      ],
    },
    {
      heading: 'Cookies und Einwilligung',
      body: [
        'Diese Website setzt keine Cookies zu Werbezwecken. Technisch notwendig ist allenfalls die Speicherung Ihrer Entscheidung über die Cookie-Einstellungen; sie wird lokal in Ihrem Browser abgelegt, damit Sie nicht bei jedem Besuch erneut gefragt werden.',
        'Eine darüber hinausgehende Speicherung oder ein Auslesen von Informationen auf Ihrem Endgerät erfolgt nur mit Ihrer Einwilligung nach § 25 Abs. 1 TDDDG. Sie können Ihre Entscheidung jederzeit über die Cookie-Einstellungen ändern.',
      ],
    },
    {
      heading: 'Reichweitenmessung',
      body: [
        'Eine Reichweitenmessung findet nur statt, wenn Sie ausdrücklich eingewilligt haben. Ist keine Einwilligung erteilt, wird kein entsprechendes Skript geladen. Sofern eine Messung eingesetzt wird, erfolgt sie ohne geräteübergreifende Wiedererkennung und ohne Übermittlung an Werbenetzwerke.',
      ],
      pendingNote:
        'Ist eine Reichweitenmessung aktiv, sind Anbieter, Zweck, Rechtsgrundlage, Speicherdauer und etwaige Auftragsverarbeitung hier zu ergänzen.',
    },
    {
      heading: 'Karte und Anfahrt',
      body: [
        'Es wird keine interaktive Karte eingebettet. Auf der Kontaktseite finden Sie die Anschrift sowie einen Link, mit dem Sie die Adresse in einer Kartenanwendung Ihrer Wahl öffnen können. Ein Aufruf dieses Links erfolgt allein durch Ihre Entscheidung; anschließend gelten die Datenschutzbestimmungen des jeweiligen Anbieters.',
      ],
    },
    {
      heading: 'Social Media',
      body: [
        'Es sind keine Inhalte von Facebook, Instagram oder anderen Netzwerken eingebettet. Verweise auf Profile der Kanzlei sind einfache Links. Erst wenn Sie einen solchen Link anklicken, werden Daten an den jeweiligen Anbieter übertragen.',
      ],
    },
    {
      heading: 'Empfänger und Auftragsverarbeitung',
      body: [
        'Personenbezogene Daten werden nur weitergegeben, wenn dies zur Erfüllung eines Vertrags oder einer rechtlichen Pflicht erforderlich ist oder Sie eingewilligt haben. Dienstleister, die im Auftrag Daten verarbeiten, werden vertraglich nach Art. 28 DSGVO gebunden.',
        'Eine Übermittlung in Staaten außerhalb der Europäischen Union ist nicht vorgesehen.',
      ],
      pendingNote:
        'Vor Veröffentlichung ist die Liste der tatsächlich eingesetzten Auftragsverarbeiter zu ergänzen, mindestens Hosting und E-Mail-Zustellung.',
    },
    {
      heading: 'Ihre Rechte',
      body: [
        'Sie haben das Recht auf Auskunft über die zu Ihrer Person verarbeiteten Daten, auf Berichtigung, auf Löschung, auf Einschränkung der Verarbeitung, auf Datenübertragbarkeit sowie ein Widerspruchsrecht gegen eine Verarbeitung, die auf berechtigten Interessen beruht.',
        'Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen. Die Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung bleibt unberührt.',
        'Ihnen steht ein Beschwerderecht bei einer Datenschutzaufsichtsbehörde zu. Für die Kanzlei ist das Bayerische Landesamt für Datenschutzaufsicht zuständig.',
      ],
    },
    {
      heading: 'Verschwiegenheit',
      body: [
        'Über den Datenschutz hinaus gilt die berufsrechtliche Verschwiegenheitspflicht. Sie erstreckt sich auf alles, was der Kanzlei im Rahmen der Tätigkeit bekannt wird, und besteht auch nach Beendigung eines Mandats.',
      ],
    },
  ],
  updated: 'Stand dieser Erklärung: siehe Fußzeile dieser Seite.',
  seo: {
    intent: 'Nutzer will wissen, welche Daten verarbeitet werden und welche Rechte bestehen.',
    focus: 'Datenschutzerklärung Kanzlei Jasmina Hodzic',
    supporting: [],
    title: 'Datenschutzerklärung | Kanzlei Jasmina Hodzic',
    description:
      'Welche Daten beim Besuch dieser Website und bei einer Kontaktaufnahme verarbeitet werden, auf welcher Grundlage und welche Rechte Sie haben.',
    index: true,
  },
} as const

export const cookiePage = {
  h1: 'Cookie-Einstellungen',
  lead: 'Diese Website ist so gebaut, dass sie ohne Cookies zu Werbezwecken funktioniert. Was gespeichert wird, entscheiden Sie hier.',
  categories: [
    {
      key: 'notwendig' as const,
      title: 'Notwendig',
      required: true,
      body: 'Erforderlich für den Betrieb der Website. Dazu gehört die Speicherung Ihrer Entscheidung auf dieser Seite, damit Sie nicht bei jedem Besuch erneut gefragt werden. Diese Speicherung erfolgt lokal in Ihrem Browser und kann nicht abgewählt werden, ohne die Funktion aufzugeben.',
      items: [
        {
          name: 'kjh-consent',
          purpose: 'Speichert Ihre Auswahl auf dieser Seite.',
          storage: 'Lokaler Speicher des Browsers',
          duration: 'Bis Sie sie ändern oder den Browserspeicher löschen',
        },
      ],
    },
    {
      key: 'statistik' as const,
      title: 'Reichweitenmessung',
      required: false,
      body: 'Hilft zu verstehen, welche Seiten gelesen werden. Wird nur nach Ihrer Einwilligung geladen. Ohne Einwilligung wird kein entsprechendes Skript ausgeliefert. Es findet keine geräteübergreifende Wiedererkennung und keine Weitergabe an Werbenetzwerke statt.',
      items: [],
      inactiveNote:
        'Derzeit ist keine Reichweitenmessung eingerichtet. Diese Kategorie bleibt daher ohne Wirkung, bis eine Messung konfiguriert wird.',
    },
  ],
  notUsedHeading: 'Was hier nicht eingesetzt wird',
  notUsed: [
    'Meta-Pixel und andere Werbe-Pixel',
    'Google Analytics, Google Tag Manager und Google Fonts',
    'eingebettete Karten, Videos oder Social-Media-Inhalte',
    'geräteübergreifendes Tracking oder Profilbildung',
    'Cookies, die vor Ihrer Entscheidung gesetzt werden',
  ],
  saveLabel: 'Auswahl speichern',
  acceptLabel: 'Alle zulassen',
  rejectLabel: 'Nur notwendige',
  currentStateHeading: 'Ihre aktuelle Auswahl',
  seo: {
    intent: 'Nutzer will Cookie-Einstellungen prüfen oder ändern.',
    focus: 'Cookie-Einstellungen',
    supporting: [],
    title: 'Cookie-Einstellungen | Kanzlei Jasmina Hodzic',
    description:
      'Welche Speicherungen diese Website verwendet, was nur mit Einwilligung geladen wird und wie Sie Ihre Auswahl jederzeit ändern.',
    index: false,
  },
} as const

export const accessibilityPage = {
  h1: 'Barrierefreiheit',
  lead: 'Diese Website soll für möglichst viele Menschen nutzbar sein — auch mit Tastatur, mit Screenreader, bei starker Vergrößerung und ohne Animation.',
  statusHeading: 'Angestrebter Stand',
  statusBody: [
    'Als Maßstab dienen die Web Content Accessibility Guidelines (WCAG) in der Version 2.2, Konformitätsstufe AA. Die Umsetzung wurde bei der Entwicklung geprüft; eine externe Konformitätsbewertung liegt nicht vor.',
  ],
  measuresHeading: 'Umgesetzte Maßnahmen',
  measures: [
    'semantische Struktur mit einer Hauptüberschrift je Seite und logischer Überschriftenfolge',
    'Sprunglink zum Hauptinhalt als erstes fokussierbares Element',
    'durchgehend sichtbarer Tastaturfokus mit ausreichendem Kontrast',
    'Hauptnavigation und mobiles Menü vollständig mit der Tastatur bedienbar, mit Fokusführung und Schließen über die Escape-Taste',
    'Formularfelder mit dauerhaft sichtbaren Beschriftungen, beschreibenden Fehlermeldungen und einer Fehlerübersicht, die von Screenreadern angekündigt wird',
    'Farbkontraste von mindestens 4,5:1 für Text und 3:1 für grafische Bedienelemente',
    'Bedienelemente mit einer Zielfläche von mindestens 44 × 44 Pixeln',
    'Berücksichtigung der Systemeinstellung für reduzierte Bewegung; die Signaturanimation wird dann durch eine statische Darstellung ersetzt',
    'Nutzbarkeit bei 200 Prozent Vergrößerung ohne horizontales Scrollen der Seite',
    'Kennzeichnung von Sprachwechseln im Text, damit Screenreader die richtige Aussprache verwenden',
  ],
  limitsHeading: 'Bekannte Einschränkungen',
  limits: [
    'Für Fotografien liegen die endgültigen Alternativtexte erst vor, wenn die Aufnahmen bereitgestellt sind. Bis dahin werden keine Platzhalterbilder verwendet.',
    'PDF-Dokumente werden derzeit nicht angeboten. Sollten künftig Dokumente bereitgestellt werden, sind diese gesondert zu prüfen.',
  ],
  feedbackHeading: 'Rückmeldung',
  feedbackBody:
    'Wenn Sie auf eine Barriere stoßen, melden Sie sie bitte. Beschreiben Sie möglichst die Seite, das verwendete Gerät und die eingesetzte Hilfstechnologie. Rückmeldungen werden geprüft und, soweit möglich, behoben.',
  seo: {
    intent: 'Nutzer sucht die Erklärung zur Barrierefreiheit und einen Rückmeldeweg.',
    focus: 'Barrierefreiheit Erklärung',
    supporting: [],
    title: 'Barrierefreiheit | Kanzlei Jasmina Hodzic',
    description:
      'Angestrebter Stand nach WCAG 2.2 AA, umgesetzte Maßnahmen, bekannte Einschränkungen und Rückmeldemöglichkeit.',
    index: true,
  },
} as const
