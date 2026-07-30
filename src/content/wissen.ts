import type { Article } from './types'

export const wissenHub = {
  eyebrow: 'Wissen, das weiterhilft',
  h1: 'Was sich ändert.\nUnd was es für Sie bedeutet.',
  lead: 'Neue Regeln und Urteile sind erst dann hilfreich, wenn klar wird, welche Konsequenzen sie für Unternehmen oder Privatpersonen haben.',
  formats: [
    {
      key: 'steuerklar' as const,
      name: 'Steuerklar',
      href: '/wissen/steuerklar',
      description:
        'Kurze deutsche Beiträge, die ein konkretes Thema in verständlicher Sprache erklären: worum es geht, wer betroffen ist und was geprüft werden sollte.',
    },
    {
      key: 'porezna-kafa' as const,
      name: 'Porezna kafa',
      href: '/wissen/porezna-kafa',
      description:
        'Ein Bildungsformat für Menschen, die in Deutschland leben, arbeiten oder ein Unternehmen führen.',
      requires: 'poreznaKafa' as const,
    },
    {
      key: 'fristen' as const,
      name: 'Fristen und Änderungen',
      href: '/wissen/fristen-und-aenderungen',
      description:
        'Welche Fristen es gibt, wovon ihre Länge abhängt und woran sich der eigene Termin ablesen lässt.',
    },
    {
      key: 'faq' as const,
      name: 'Häufige Fragen',
      href: '/wissen/faq',
      description: 'Was Mandanten vor der ersten Anfrage wissen möchten.',
    },
  ],
  editorialNote: {
    heading: 'Wie diese Beiträge entstehen',
    body: [
      'Jeder Beitrag beschreibt eine Situation, benennt die Betroffenen und endet mit den Punkten, die geprüft werden sollten. Es wird kein Ergebnis versprochen und keine Empfehlung für einen Einzelfall gegeben.',
      'Jeder Beitrag trägt das Datum der letzten fachlichen Prüfung. Ändert sich die Rechtslage, wird der Beitrag überarbeitet oder gekennzeichnet.',
      'Wo Inhalte auf externe Quellen zurückgehen, erhält jedes Thema eine eigene Einordnung der Kanzlei unter der Überschrift „Was bedeutet das für Sie?“. Ein ungefilterter Nachrichtenstrom wird nicht als Wissensangebot ausgegeben.',
    ],
  },
  disclaimer:
    'Die Beiträge dienen der allgemeinen Information. Sie stellen keine steuerliche Beratung im Einzelfall dar und können eine Beratung nicht ersetzen. Maßgeblich ist stets der konkrete Sachverhalt.',
  seo: {
    intent:
      'Suchende möchten steuerliche Zusammenhänge verstehen und prüfen dabei auch die fachliche Substanz der Kanzlei.',
    focus: 'Steuerwissen München Kanzlei',
    supporting: ['Steuerberater erklärt verständlich', 'Steuerliche Fristen Überblick'],
    title: 'Wissen: Steuerthemen verständlich erklärt | J. Hodzic',
    description:
      'Steuerklar und weitere Formate: konkrete Themen verständlich erklärt, mit Angabe der letzten fachlichen Prüfung und klarem Hinweis auf die Grenzen.',
    index: true,
  },
} as const

export const steuerklarIndex = {
  eyebrow: 'Steuerklar',
  h1: 'Ein Thema. Verständlich erklärt.',
  lead: 'Kurze Beiträge zu Fragen, die in der Praxis regelmäßig auftreten. Jeder Beitrag benennt, wer betroffen ist und was zu prüfen ist — ohne Empfehlung für den Einzelfall.',
  seo: {
    intent: 'Suchende wollen ein konkretes steuerliches Thema verstehen.',
    focus: 'Steuerthemen verständlich erklärt',
    supporting: ['Finanzamt Schreiben was tun', 'Steuerberaterwechsel Ablauf', 'Erbfall Steuer erste Schritte'],
    title: 'Steuerklar — Beiträge der Kanzlei | Jasmina Hodzic',
    description:
      'Beiträge zu konkreten steuerlichen Situationen: Ausgangslage, Betroffene, Bedeutung und die Punkte, die geprüft werden sollten.',
    index: true,
  },
} as const

export const poreznaKafaIndex = {
  eyebrow: 'Porezna kafa',
  h1: 'Porezi u Njemačkoj. Objašnjeno bez žurbe.',
  lead: 'Kratki tekstovi za ljude koji žive, rade ili vode firmu u Njemačkoj.',
  note: 'Dieses Format erscheint erst nach Bestätigung von Name, Sprache und fachlicher Durchsicht.',
  seo: {
    intent:
      'BHS-sprachige Personen in Deutschland suchen verständliche Erklärungen zu deutschen Steuerthemen.',
    focus: 'porezni savjetnik Njemačka',
    supporting: ['porezi u Njemačkoj objašnjeno', 'knjigovodstvo Njemačka'],
    title: 'Porezna kafa | Kanzlei Jasmina Hodzic',
    description: 'Kratki edukativni tekstovi o poreskim temama u Njemačkoj.',
    index: false,
  },
} as const

/**
 * Fristenseite.
 *
 * Bewusst ohne konkrete Jahreszahlen und Stichtage: Fristen wurden in den
 * vergangenen Jahren mehrfach gesetzlich verändert. Eine Website, die einmal
 * Zahlen nennt und dann nicht gepflegt wird, richtet mehr Schaden an als
 * Nutzen. Stattdessen wird erklärt, wovon die eigene Frist abhängt — und die
 * gepflegte Terminliste ist ein redaktionell befüllbarer Bereich.
 */
export const fristenPage = {
  eyebrow: 'Fristen und Änderungen',
  h1: 'Nicht jede Frist gilt für jeden.\nEntscheidend ist, welche für Sie gilt.',
  lead: 'Abgabefristen unterscheiden sich danach, ob eine Erklärung selbst abgegeben wird oder durch eine Kanzlei, um welche Steuerart es geht und um welches Jahr. Deshalb beginnt diese Seite nicht mit Daten, sondern mit den Kriterien.',
  criteriaHeading: 'Wovon Ihre Frist abhängt',
  criteria: [
    {
      label: 'Wer die Erklärung abgibt',
      text: 'Für steuerlich beratene Personen gelten längere Abgabefristen als für die Abgabe ohne Beratung. Das ist der Unterschied mit der größten Wirkung.',
    },
    {
      label: 'Um welches Steuerjahr es geht',
      text: 'Die Fristen wurden für mehrere Jahre gesetzlich verlängert und werden schrittweise zurückgeführt. Deshalb kann für zwei aufeinanderfolgende Jahre Unterschiedliches gelten.',
    },
    {
      label: 'Um welche Steuerart es geht',
      text: 'Voranmeldungen, Jahreserklärungen, Anzeigen bei Erbschaft oder Schenkung und Lohnsteueranmeldungen folgen jeweils eigenen Terminen.',
    },
    {
      label: 'Ob eine Aufforderung vorliegt',
      text: 'Wird zur Abgabe aufgefordert oder eine Frist gesetzt, gilt der genannte Termin — unabhängig von der allgemeinen Frist.',
    },
    {
      label: 'Ob eine Verlängerung beantragt wurde',
      text: 'Eine Verlängerung ist möglich, aber nicht selbstverständlich. Sie sollte begründet und vor Ablauf der Frist beantragt werden.',
    },
  ],
  practiceHeading: 'Was in der Praxis hilft',
  practice: [
    'Eingehende Schreiben des Finanzamts sofort mit Datum erfassen — viele Fristen laufen ab Bekanntgabe des Schreibens, nicht ab Kenntnisnahme.',
    'Bei laufenden Mandaten die Fristen der Kanzlei überlassen und Unterlagen zu den vereinbarten Terminen bereitstellen.',
    'Wenn eine Frist nicht gehalten werden kann: das früh mitteilen. Ein Antrag vor Ablauf ist etwas anderes als eine Erklärung danach.',
    'Bei Erbschaft und Schenkung gilt eine gesonderte Anzeigepflicht mit kurzer Frist. Sie besteht unabhängig davon, ob am Ende Steuer anfällt.',
  ],
  listHeading: 'Aktuelle Termine und Änderungen',
  emptyState: {
    heading: 'Derzeit sind keine Termine eingetragen.',
    body: 'Dieser Bereich wird redaktionell gepflegt. Es werden nur Termine veröffentlicht, die zum Zeitpunkt der Veröffentlichung fachlich geprüft sind — damit hier keine veralteten Daten stehen.',
  },
  /** Redaktionell befüllbar. Leer = Empty-State wird angezeigt. */
  entries: [] as { date: string; title: string; text: string; audience: string }[],
  cta: { label: 'Frist besprechen', href: '/kontakt' },
  seo: {
    intent:
      'Suchende wollen wissen, welche Abgabefrist für sie gilt und was bei Fristproblemen zu tun ist.',
    focus: 'Steuererklärung Frist Steuerberater',
    supporting: ['Abgabefrist Steuererklärung beraten', 'Fristverlängerung Finanzamt Antrag'],
    title: 'Fristen und Änderungen | Kanzlei Jasmina Hodzic',
    description:
      'Wovon Ihre Abgabefrist abhängt, was bei Aufforderungen und Verlängerungen gilt und was bei drohendem Fristablauf hilft.',
    index: true,
  },
} as const

/**
 * Beiträge.
 *
 * Die Beiträge behandeln bewusst Abläufe und Systematik statt einzelner
 * Betragsgrenzen. Damit bleiben sie auch dann zutreffend, wenn sich Zahlen
 * ändern — und sie erzeugen keine Scheingenauigkeit.
 */
export const articles: Article[] = [
  {
    slug: 'schreiben-vom-finanzamt',
    format: 'steuerklar',
    language: 'de',
    title: 'Ein Schreiben vom Finanzamt: die ersten drei Handgriffe',
    summary:
      'Post vom Finanzamt löst häufig mehr Unruhe aus als nötig. Die meisten Schreiben sind keine Entscheidung, sondern eine Nachfrage oder ein Hinweis. Entscheidend ist, welche Art von Schreiben vorliegt und welche Frist läuft.',
    published: '2026-01-14',
    reviewed: '2026-01-14',
    author: 'Jasmina Hodzic, Steuerberaterin',
    affected: [
      'Privatpersonen, die eine Erklärung abgegeben haben und eine Rückfrage erhalten',
      'Unternehmen mit angekündigter Prüfung oder Nachfrage zur Umsatzsteuer',
      'Personen, die zur Abgabe einer Erklärung aufgefordert werden',
      'Mandanten, deren Bescheid von der Erklärung abweicht',
    ],
    relevance: [
      'Viele Schreiben enthalten eine Frist. Läuft sie ab, ist eine Reaktion oft nur noch eingeschränkt möglich — etwa wenn die Einspruchsfrist gegen einen Bescheid verstrichen ist.',
      'Ein Bescheid ist keine Bestätigung der Richtigkeit. Er kann von der Erklärung abweichen, ohne dass die Abweichung im Text erläutert wird.',
      'Eine Nachfrage bedeutet nicht, dass ein Fehler vorliegt. Häufig geht es um einen Nachweis, der schlicht fehlt.',
    ],
    checks: [
      'Art des Schreibens feststellen: Bescheid, Aufforderung, Nachfrage, Ankündigung einer Prüfung oder Mahnung.',
      'Das Datum der Bekanntgabe notieren, weil Fristen daran anknüpfen — nicht am Tag, an dem der Brief geöffnet wurde.',
      'Bei einem Bescheid: die festgesetzten Beträge mit der abgegebenen Erklärung vergleichen und Abweichungen markieren.',
      'Prüfen, ob der Bescheid unter Vorbehalt der Nachprüfung steht oder vorläufig ist — davon hängt ab, wie er später noch geändert werden kann.',
      'Bei laufendem Mandat das Schreiben unverzüglich weitergeben, auch wenn es unverständlich erscheint.',
      'Keine Zahlung leisten, nur um Ruhe zu haben, ohne die Festsetzung geprüft zu haben — und umgekehrt eine fällige Zahlung nicht wegen eines Einspruchs aussetzen, ohne die Aussetzung zu beantragen.',
    ],
    relatedService: 'unternehmen/laufende-steuerberatung',
    seo: {
      intent:
        'Person hat ein Schreiben oder einen Bescheid vom Finanzamt erhalten und will wissen, wie sie einordnen und reagieren soll.',
      focus: 'Schreiben vom Finanzamt was tun',
      supporting: [
        'Steuerbescheid prüfen Frist',
        'Einspruch Steuerbescheid Frist',
        'Vorbehalt der Nachprüfung Bedeutung',
      ],
      title: 'Schreiben vom Finanzamt: die ersten Schritte | Steuerklar',
      description:
        'Bescheid, Nachfrage oder Aufforderung? Wie Sie ein Schreiben vom Finanzamt einordnen, welche Frist gilt und was zuerst zu prüfen ist.',
      index: true,
    },
  },
  {
    slug: 'steuerberater-wechseln',
    format: 'steuerklar',
    language: 'de',
    title: 'Steuerberater wechseln: was mit den Unterlagen passiert',
    summary:
      'Ein Wechsel scheitert selten an rechtlichen Hürden, sondern an Unklarheit über Zeitpunkt und Unterlagen. Beides lässt sich vorher klären.',
    published: '2026-02-11',
    reviewed: '2026-02-11',
    author: 'Jasmina Hodzic, Steuerberaterin',
    affected: [
      'Unternehmen, die mit der Bearbeitung oder Erreichbarkeit unzufrieden sind',
      'Mandanten, deren Sachverhalt fachlich anders gelagert ist als bisher, etwa mit neuem Auslandsbezug',
      'Betriebe, bei denen Abschlüsse oder Erklärungen rückständig sind',
      'Privatpersonen mit mehreren offenen Jahren',
    ],
    relevance: [
      'Der Wechsel ist jederzeit möglich; es gibt keine Bindung an ein Kalenderjahr. Praktisch günstig sind der Beginn eines Wirtschaftsjahres oder der Zeitpunkt nach Abgabe eines Abschlusses.',
      'Mandantenunterlagen sind herauszugeben. Zurückbehalten werden können unter Umständen eigene Arbeitsergebnisse der bisherigen Kanzlei, solange Honorare offen sind.',
      'Für die Übernahme wird eine Vollmacht benötigt, damit die neue Kanzlei gegenüber dem Finanzamt handeln und Daten abrufen kann.',
    ],
    checks: [
      'Festlegen, ab welchem Zeitraum die neue Kanzlei zuständig sein soll und wer das laufende Jahr abschließt.',
      'Offene Honorare klären, weil sie die Herausgabe von Arbeitsergebnissen verzögern können.',
      'Liste der benötigten Unterlagen erstellen: letzte Abschlüsse, Erklärungen, Bescheide, Buchhaltungsdaten, Anlagenverzeichnis, Lohnkonten.',
      'Prüfen, in welchem Format Buchhaltungsdaten übergeben werden, damit Vorjahresvergleiche erhalten bleiben.',
      'Bestehende Fristen und angekündigte Prüfungen benennen, damit im Übergang nichts liegen bleibt.',
      'Vollmachten und Bankeinzüge aktualisieren und den Widerruf der alten Vollmacht nicht vergessen.',
    ],
    relatedService: 'unternehmen/laufende-steuerberatung',
    seo: {
      intent:
        'Person oder Unternehmen erwägt den Wechsel der Steuerkanzlei und will Ablauf, Zeitpunkt und Unterlagenübergabe verstehen.',
      focus: 'Steuerberater wechseln Ablauf',
      supporting: [
        'Steuerberaterwechsel Unterlagen Herausgabe',
        'Steuerberater wechseln Zeitpunkt',
        'Vollmacht Steuerberater Finanzamt',
      ],
      title: 'Steuerberater wechseln: Ablauf und Unterlagen | Steuerklar',
      description:
        'Wann ein Wechsel sinnvoll ist, welche Unterlagen herausgegeben werden müssen und welche Punkte im Übergang geklärt sein sollten.',
      index: true,
    },
  },
  {
    slug: 'erbfall-erste-schritte',
    format: 'steuerklar',
    language: 'de',
    title: 'Ein Erbfall ist eingetreten: die ersten steuerlichen Schritte',
    summary:
      'Nach einem Todesfall stehen persönliche Aufgaben im Vordergrund. Parallel laufen steuerliche Pflichten an, die kurze Fristen haben und unabhängig davon bestehen, ob am Ende Steuer anfällt.',
    published: '2026-03-24',
    reviewed: '2026-03-24',
    author: 'Jasmina Hodzic, Steuerberaterin',
    affected: [
      'Alleinerben und Miterben',
      'Erbengemeinschaften, die eine Auseinandersetzung planen',
      'Erben mit Wohnsitz im Ausland oder Nachlass im Ausland',
      'Erben von Betriebsvermögen oder Gesellschaftsanteilen',
      'Beschenkte, bei denen eine Schenkung noch nicht angezeigt wurde',
    ],
    relevance: [
      'Für Erwerbe von Todes wegen besteht eine eigene Anzeigepflicht gegenüber dem Finanzamt. Sie gilt grundsätzlich auch dann, wenn nach Freibeträgen keine Steuer zu erwarten ist.',
      'Die Frist für diese Anzeige ist kurz und läuft ab dem Zeitpunkt, in dem der Erwerb bekannt wird. Sie ist nicht identisch mit der Frist für die Erbschaftsteuererklärung.',
      'Bei Immobilien und Betriebsvermögen entscheidet die Bewertung maßgeblich über die Höhe der Steuer. Die dafür nötigen Angaben stammen aus Unterlagen, die im Nachlass gesucht werden müssen.',
      'Erbschaftsteuer wird auf den Erwerb erhoben, nicht auf verfügbares Geld. Besteht der Nachlass überwiegend aus Immobilien, kann eine Steuerzahlung auf Liquidität treffen, die nicht vorhanden ist.',
      'Miterben haften für die Steuer nach eigenen Regeln, und eine Auseinandersetzung der Erbengemeinschaft kann zusätzliche steuerliche Folgen auslösen.',
    ],
    checks: [
      'Klären, wer Erbe ist und in welcher Höhe — bei mehreren Beteiligten wird jeder Erwerb gesondert beurteilt.',
      'Die Anzeige gegenüber dem Finanzamt vormerken und nicht bis zur vollständigen Aufstellung des Nachlasses warten.',
      'Bestandsaufnahme erstellen: Grundstücke, Konten, Depots, Beteiligungen, Lebensversicherungen, Hausrat sowie Schulden und Bestattungskosten.',
      'Unterlagen zu Immobilien zusammenstellen, insbesondere Grundbuchauszug, Mietverträge und Angaben zu Baujahr und Fläche.',
      'Vorschenkungen der letzten zehn Jahre ermitteln, weil sie zusammengerechnet werden.',
      'Bei Betriebsvermögen prüfen, ob eine Begünstigung in Betracht kommt und welche Fristen danach eingehalten werden müssen.',
      'Bei Auslandsberührung früh klären, welcher Staat besteuern darf und ob eine Anrechnung möglich ist.',
      'Liquidität für eine mögliche Steuerzahlung einplanen, bevor über die Verteilung des Nachlasses entschieden wird.',
    ],
    relatedService: 'privatpersonen/erbschaft-und-schenkung',
    seo: {
      intent:
        'Erbe will wissen, welche steuerlichen Pflichten nach einem Todesfall bestehen und was zuerst zu tun ist.',
      focus: 'Erbfall Steuer erste Schritte',
      supporting: [
        'Erbschaft anzeigen Finanzamt Frist',
        'Erbschaftsteuererklärung Ablauf',
        'Nachlass bewerten Erbschaftsteuer',
      ],
      title: 'Erbfall: die ersten steuerlichen Schritte | Steuerklar',
      description:
        'Anzeigepflicht, Bewertung, Fristen und Liquidität: welche steuerlichen Aufgaben nach einem Erbfall anlaufen und in welcher Reihenfolge.',
      index: true,
    },
  },
]
