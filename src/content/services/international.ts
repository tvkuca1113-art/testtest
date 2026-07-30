import type { HubPage, ServicePage } from '../types'

export const internationalHub: HubPage = {
  slug: 'internationales-steuerrecht',
  navLabel: 'Internationales Steuerrecht',
  eyebrow: 'Internationales Steuerrecht',
  h1: 'Wenn mehrere Länder beteiligt sind,\nbraucht es eine klare steuerliche Einordnung.',
  lead: 'Wohnsitz, Einkommen, Beteiligungen, Vermögen oder geschäftliche Aktivitäten können steuerlich mehrere Staaten berühren. Entscheidend ist nicht nur, wo etwas stattfindet, sondern auch, welche nationalen Regeln, Abkommen und Meldepflichten zusammenwirken.',
  seo: {
    intent:
      'Person oder Unternehmen mit Auslandsbezug sucht eine Kanzlei in München, die grenzüberschreitende Sachverhalte beurteilt und die deutschen Pflichten benennt.',
    focus: 'internationales Steuerrecht München',
    supporting: [
      'Steuerberater Doppelbesteuerungsabkommen München',
      'grenzüberschreitende Steuerberatung München',
      'Steuerberater Auslandsbezug Unternehmen München',
      'Wegzugsbesteuerung Beratung München',
    ],
    title: 'Internationales Steuerrecht — Kanzlei in München | Jasmina Hodzic',
    description:
      'Grenzüberschreitende Sachverhalte, Doppelbesteuerungsabkommen, Melde- und Dokumentationspflichten: steuerliche Einordnung für Unternehmen und Privatpersonen.',
    index: true,
  },
  intro: [
    'Internationale Sachverhalte werden selten dadurch schwierig, dass eine einzelne Regel unklar ist. Schwierig wird es, weil mehrere Ebenen gleichzeitig gelten: das nationale Recht beider Staaten, ein Abkommen zwischen ihnen, europäische Vorgaben und eigenständige Melde- und Dokumentationspflichten.',
    'Die Beratung ordnet diese Ebenen in eine Reihenfolge. Zuerst wird die Ausgangslage festgestellt, dann die Steuerpflicht, dann die Zuordnung der Besteuerungsrechte und erst zuletzt die Frage, was zu erklären und zu melden ist.',
    'Ein Hinweis zur Bezeichnung: „Internationales Steuerrecht“ beschreibt hier einen Beratungsschwerpunkt. Es handelt sich nicht um die Angabe eines amtlich verliehenen Fachberatertitels.',
  ],
  order: [
    'internationales-steuerrecht/grenzueberschreitende-sachverhalte',
    'internationales-steuerrecht/doppelbesteuerungsabkommen',
    'internationales-steuerrecht/compliance-und-reporting',
    'internationales-steuerrecht/international-mobile-personen',
    'internationales-steuerrecht/unternehmen-mit-auslandsbezug',
  ],
  closing: {
    heading: 'Zwei Staaten, eine offene Frage?',
    body: 'Für eine erste Einordnung genügen meist drei Angaben: welche Staaten beteiligt sind, wo der Wohnsitz oder Sitz liegt und um welche Art von Einkünften oder Vermögen es geht.',
  },
}

export const internationalServices: ServicePage[] = [
  {
    slug: 'internationales-steuerrecht/grenzueberschreitende-sachverhalte',
    hub: 'internationales-steuerrecht',
    navLabel: 'Grenzüberschreitende Sachverhalte',
    eyebrow: 'Grenzüberschreitende Sachverhalte',
    h1: 'Die erste Aufgabe ist nicht die Berechnung.\nSie ist die Feststellung des Sachverhalts.',
    lead: 'Bei internationalen Fällen entscheidet die Ausgangslage über fast alles: Wohnsitz, Aufenthaltstage, Ort der Tätigkeit, Lage des Vermögens. Wird sie unpräzise erfasst, ist auch die beste Berechnung wertlos.',
    seo: {
      intent:
        'Person oder Unternehmen mit unklarer Auslandssituation will die eigene steuerliche Ausgangslage sauber feststellen lassen.',
      focus: 'grenzüberschreitende Sachverhalte Steuerberatung',
      supporting: [
        'steuerliche Ansässigkeit prüfen',
        'unbeschränkte beschränkte Steuerpflicht Beratung',
        'Auslandsbezug Steuererklärung Deutschland',
      ],
      title: 'Grenzüberschreitende Sachverhalte prüfen | Kanzlei Jasmina Hodzic',
      description:
        'Steuerpflicht, Ansässigkeit und Zuordnung der Einkünfte bei Auslandsbezug — Feststellung der Ausgangslage als Grundlage jeder Beurteilung.',
      index: true,
    },
    situation: {
      heading: 'Woran es meist scheitert',
      body: [
        'Häufig liegt keine falsche Berechnung vor, sondern eine ungenaue Annahme: Ein Wohnsitz gilt als aufgegeben, obwohl eine Wohnung weiter zur Verfügung steht. Aufenthaltstage werden geschätzt statt dokumentiert. Ein Arbeitsort wird angegeben, obwohl die Tätigkeit tatsächlich in mehreren Staaten ausgeübt wird.',
        'Erst wenn diese Punkte belastbar festgehalten sind, lässt sich beurteilen, welcher Staat besteuern darf. Deshalb steht am Anfang eine strukturierte Aufnahme — und nicht eine Berechnung.',
      ],
    },
    forWhom: {
      heading: 'Für wen dieser Schritt sinnvoll ist',
      items: [
        'Personen, die nicht sicher sind, in welchem Staat sie steuerlich ansässig sind',
        'Personen mit Wohnsitzen oder Aufenthalten in mehreren Staaten',
        'Unternehmen, die erstmals im Ausland tätig werden',
        'Mandate, bei denen bereits Rückfragen des Finanzamts zum Auslandsbezug vorliegen',
        'Fälle, in denen zwei Staaten dasselbe Einkommen besteuern wollen',
      ],
    },
    scope: {
      heading: 'Was in diesem Schritt geklärt wird',
      items: [
        {
          label: 'Wohnsitz und Aufenthalt',
          text: 'Feststellung, ob in Deutschland ein Wohnsitz oder ein gewöhnlicher Aufenthalt besteht — beides folgt eigenen Kriterien und ist unabhängig von der Meldeadresse zu beurteilen.',
        },
        {
          label: 'Steuerpflicht',
          text: 'Einordnung als unbeschränkt oder beschränkt steuerpflichtig, einschließlich der Sonderfälle, in denen eine erweiterte Steuerpflicht in Betracht kommt.',
        },
        {
          label: 'Ansässigkeit nach Abkommen',
          text: 'Wenn beide Staaten eine unbeschränkte Steuerpflicht annehmen, entscheidet das Abkommen anhand einer festgelegten Reihenfolge von Kriterien.',
        },
        {
          label: 'Einkunftsarten trennen',
          text: 'Zuordnung der Einkünfte nach Art und Quelle, weil Abkommen für jede Einkunftsart eigene Regeln enthalten.',
        },
        {
          label: 'Dokumentation',
          text: 'Festlegung, welche Nachweise gesammelt werden sollten — insbesondere Reise- und Aufenthaltsnachweise, weil sie später kaum rekonstruierbar sind.',
        },
      ],
    },
    needed: {
      heading: 'Welche Angaben benötigt werden',
      items: [
        'Übersicht der Wohnsitze und Aufenthaltszeiträume der betroffenen Jahre',
        'Art, Höhe und Quellstaat der Einkünfte',
        'Angaben zu Immobilien, Konten und Beteiligungen je Staat',
        'Arbeits- oder Auftragsverhältnisse mit Angabe des Tätigkeitsorts',
        'bereits ergangene Bescheide beider Staaten',
      ],
    },
    faq: [
      {
        q: 'Reicht eine Abmeldung beim Einwohnermeldeamt, um den Wohnsitz zu beenden?',
        a: 'Nein. Der steuerliche Wohnsitzbegriff knüpft an tatsächliche Verhältnisse an, insbesondere daran, ob eine Wohnung beibehalten und genutzt werden kann. Die melderechtliche Abmeldung allein ist dafür nicht entscheidend.',
      },
      {
        q: 'Kann ich in zwei Staaten unbeschränkt steuerpflichtig sein?',
        a: 'Das kommt vor. In diesem Fall bestimmt das anwendbare Doppelbesteuerungsabkommen, welcher Staat als Ansässigkeitsstaat gilt. Die doppelte Steuerpflicht wird dadurch nicht aufgehoben, aber die Besteuerungsrechte werden zugeordnet.',
      },
      {
        q: 'Wie lange dauert diese Feststellung?',
        a: 'Sie hängt davon ab, wie vollständig die Angaben vorliegen. Bei klarer Ausgangslage ist eine erste Einordnung schnell möglich; bei mehreren Jahren und wechselnden Aufenthalten ist mehr Aufarbeitung nötig.',
      },
    ],
    related: [
      'internationales-steuerrecht/doppelbesteuerungsabkommen',
      'internationales-steuerrecht/international-mobile-personen',
      'privatpersonen/internationaler-sachverhalt',
    ],
    cta: {
      heading: 'Ausgangslage feststellen lassen',
      body: 'Nennen Sie die beteiligten Staaten und die betroffenen Jahre. Alles Weitere wird strukturiert abgefragt.',
    },
  },

  {
    slug: 'internationales-steuerrecht/doppelbesteuerungsabkommen',
    hub: 'internationales-steuerrecht',
    navLabel: 'Doppelbesteuerungsabkommen',
    eyebrow: 'Doppelbesteuerungsabkommen',
    h1: 'Ein Abkommen verteilt Besteuerungsrechte.\nEs senkt keine Steuer von sich aus.',
    lead: 'Doppelbesteuerungsabkommen regeln, welcher Staat welche Einkünfte besteuern darf und wie der andere Staat damit umgeht. Ob sich daraus eine Entlastung ergibt, ist eine Folge — kein Automatismus.',
    seo: {
      intent:
        'Person oder Unternehmen will wissen, wie ein Doppelbesteuerungsabkommen im konkreten Fall wirkt und welcher Staat besteuern darf.',
      focus: 'Doppelbesteuerungsabkommen Beratung',
      supporting: [
        'DBA Steuerberater München',
        'Anrechnungsmethode Freistellungsmethode',
        'Doppelbesteuerung vermeiden Beratung',
        'Progressionsvorbehalt Erklärung',
      ],
      title: 'Doppelbesteuerungsabkommen anwenden | Jasmina Hodzic',
      description:
        'Zuordnung der Besteuerungsrechte, Freistellung oder Anrechnung, Progressionsvorbehalt und Nachweispflichten — Anwendung von DBA auf konkrete Sachverhalte.',
      index: true,
    },
    situation: {
      heading: 'Ein verbreitetes Missverständnis',
      body: [
        'Viele gehen davon aus, ein Abkommen bedeute, dass Einkünfte nur einmal erklärt werden müssen. Tatsächlich kann es sein, dass Einkünfte in Deutschland zwar von der Steuer freigestellt sind, aber dennoch anzugeben sind — weil sie den Steuersatz auf das übrige Einkommen beeinflussen.',
        'Ebenso verbreitet ist die Annahme, im Ausland gezahlte Steuer werde immer vollständig angerechnet. Die Anrechnung ist jedoch begrenzt und setzt Nachweise voraus.',
      ],
    },
    forWhom: {
      heading: 'Wann die Prüfung erforderlich ist',
      items: [
        'Einkünfte aus einem Staat, mit dem ein Abkommen besteht',
        'Beschäftigung im Ausland bei inländischem Wohnsitz oder umgekehrt',
        'Renten, Pensionen und Sozialleistungen mit Auslandsbezug',
        'Dividenden, Zinsen und Lizenzen mit Quellensteuerabzug',
        'Immobilien im Ausland, insbesondere bei Vermietung oder Verkauf',
        'Unternehmen mit Tätigkeit oder Betriebsstätte im Ausland',
      ],
    },
    scope: {
      heading: 'Wie die Prüfung aufgebaut ist',
      items: [
        {
          label: 'Anwendbares Abkommen',
          text: 'Feststellung, ob und in welcher Fassung ein Abkommen anwendbar ist. Abkommen werden geändert, und Übergangsregelungen können gelten.',
        },
        {
          label: 'Ansässigkeit',
          text: 'Bestimmung des Ansässigkeitsstaats, weil daran anschließend alle weiteren Regeln hängen.',
        },
        {
          label: 'Zuordnung je Einkunftsart',
          text: 'Prüfung, welchem Staat das Besteuerungsrecht für die jeweilige Einkunftsart zusteht — für Arbeitslohn, Vermietung, Kapitalerträge, Unternehmensgewinne und Renten gelten unterschiedliche Regeln.',
        },
        {
          label: 'Methode der Entlastung',
          text: 'Ermittlung, ob die Freistellungs- oder die Anrechnungsmethode anzuwenden ist, und welche Grenzen dabei bestehen.',
        },
        {
          label: 'Progressionsvorbehalt',
          text: 'Prüfung, ob freigestellte Einkünfte in Deutschland den Steuersatz beeinflussen und damit trotzdem zu erklären sind.',
        },
        {
          label: 'Quellensteuer',
          text: 'Prüfung von Ermäßigungen oder Erstattungsverfahren und der dafür erforderlichen Bescheinigungen.',
        },
      ],
    },
    needed: {
      heading: 'Welche Nachweise gebraucht werden',
      items: [
        'ausländische Steuerbescheide und Zahlungsnachweise',
        'Bescheinigungen über einbehaltene Quellensteuer',
        'Ansässigkeitsbescheinigungen, sofern erforderlich',
        'bei Arbeitslohn: Aufstellung der Arbeitstage je Staat',
        'Verträge, aus denen sich Art und Ort der Leistung ergeben',
      ],
    },
    boundaries: {
      heading: 'Was hier nicht zugesichert wird',
      body: [
        'Ob ein anderer Staat der deutschen Beurteilung folgt, liegt nicht in der Hand der Kanzlei. Kommt es zu einer widersprüchlichen Behandlung, kann ein Verständigungsverfahren zwischen den Staaten in Betracht kommen. Dessen Ergebnis und Dauer sind nicht vorhersehbar.',
      ],
    },
    faq: [
      {
        q: 'Was bedeutet Progressionsvorbehalt?',
        a: 'Bestimmte Einkünfte sind in Deutschland steuerfrei, werden aber bei der Ermittlung des Steuersatzes berücksichtigt. Die Einkünfte selbst bleiben unversteuert, der Steuersatz auf das übrige Einkommen kann jedoch steigen.',
      },
      {
        q: 'Wird ausländische Steuer immer angerechnet?',
        a: 'Nein. Eine Anrechnung setzt voraus, dass die Steuer der deutschen Steuer entspricht, tatsächlich gezahlt wurde und nachgewiesen ist. Zudem ist sie auf den Betrag begrenzt, der auf diese Einkünfte in Deutschland entfällt.',
      },
      {
        q: 'Was gilt, wenn kein Abkommen besteht?',
        a: 'Dann richtet sich die Vermeidung einer Doppelbesteuerung nach den nationalen Regelungen, insbesondere über eine Anrechnung. Der Prüfungsweg ist ähnlich, die Möglichkeiten sind jedoch enger.',
      },
    ],
    related: [
      'internationales-steuerrecht/grenzueberschreitende-sachverhalte',
      'internationales-steuerrecht/compliance-und-reporting',
      'privatpersonen/internationaler-sachverhalt',
    ],
    cta: {
      heading: 'Abkommensfrage prüfen lassen',
      body: 'Nennen Sie Staat, Einkunftsart und Zeitraum. Damit lässt sich die Prüfung eingrenzen.',
    },
  },

  {
    slug: 'internationales-steuerrecht/compliance-und-reporting',
    hub: 'internationales-steuerrecht',
    navLabel: 'Compliance und Reporting',
    eyebrow: 'Compliance und Reporting',
    h1: 'Manche Pflichten entstehen,\nbevor überhaupt Steuer anfällt.',
    lead: 'Anzeige-, Melde- und Dokumentationspflichten hängen nicht davon ab, ob am Ende eine Zahlung fällig wird. Sie treten mit dem Sachverhalt ein — und werden häufig übersehen.',
    seo: {
      intent:
        'Person oder Unternehmen mit Auslandsbezug will wissen, welche Melde- und Dokumentationspflichten in Deutschland bestehen und wie sie erfüllt werden.',
      focus: 'internationale Steuer-Compliance Beratung',
      supporting: [
        'Anzeigepflicht Auslandsbeteiligung Finanzamt',
        'Verrechnungspreisdokumentation Beratung München',
        'Meldepflichten Auslandsvermögen Deutschland',
      ],
      title: 'Compliance und Reporting bei Auslandsbezug | J. Hodzic',
      description:
        'Anzeige-, Melde- und Dokumentationspflichten bei internationalen Sachverhalten — Umfang, Fristen und geordnete Erfüllung.',
      index: true,
    },
    situation: {
      heading: 'Wie solche Pflichten auffallen',
      body: [
        'Meist nicht durch eigene Prüfung, sondern durch ein Schreiben: Das Finanzamt fragt nach einer Beteiligung im Ausland. Eine Bank hat Daten im Rahmen des automatischen Informationsaustauschs gemeldet. Eine Betriebsprüfung verlangt eine Dokumentation zu Leistungen zwischen verbundenen Unternehmen.',
        'Zu diesem Zeitpunkt ist die Frage nicht mehr, ob eine Pflicht bestand, sondern wie mit der Verspätung umgegangen wird. Deshalb ist es sinnvoll, diese Ebene bereits beim Aufbau einer Auslandsaktivität zu klären.',
      ],
    },
    forWhom: {
      heading: 'Für wen dieser Bereich relevant ist',
      items: [
        'Personen mit Beteiligungen an ausländischen Gesellschaften',
        'Unternehmen mit Tochtergesellschaften, Betriebsstätten oder verbundenen Unternehmen im Ausland',
        'Unternehmen mit Leistungs- oder Lieferbeziehungen innerhalb einer Unternehmensgruppe',
        'Personen mit ausländischen Konten und Depots',
        'Mandate, in denen bereits eine Anfrage der Finanzverwaltung vorliegt',
      ],
    },
    scope: {
      heading: 'Welche Bereiche geprüft werden',
      items: [
        {
          label: 'Anzeigepflichten',
          text: 'Prüfung, ob der Erwerb oder die Veränderung von Beteiligungen und Betriebsstätten im Ausland dem Finanzamt anzuzeigen ist, und in welcher Frist.',
        },
        {
          label: 'Erklärungspflichten',
          text: 'Feststellung, welche Angaben in den deutschen Erklärungen zu machen sind, auch wenn die Einkünfte im Ausland besteuert werden.',
        },
        {
          label: 'Verrechnungspreise',
          text: 'Beurteilung, ob eine Dokumentation der Leistungsbeziehungen zwischen verbundenen Unternehmen erforderlich ist und welche Angaben sie enthalten muss.',
        },
        {
          label: 'Automatischer Informationsaustausch',
          text: 'Einordnung der Daten, die Staaten untereinander austauschen, und Abgleich mit dem, was in Deutschland erklärt wurde.',
        },
        {
          label: 'Nachholung',
          text: 'Wenn Pflichten nicht erfüllt wurden: geordnete Aufarbeitung, Bewertung des Vorgehens und Kommunikation mit dem Finanzamt.',
        },
      ],
    },
    boundaries: {
      heading: 'Wenn eine Berichtigung notwendig wird',
      body: [
        'Werden bislang nicht erklärte Sachverhalte festgestellt, ist zu prüfen, ob eine Berichtigung oder eine Nacherklärung erforderlich ist. Das ist ein eigenes Verfahren mit strengen Anforderungen an Vollständigkeit und Zeitpunkt. Wo die Grenze zum Steuerstrafrecht berührt wird, ist eine strafrechtliche Verteidigung Aufgabe der Rechtsanwaltschaft; die Zusammenarbeit wird dann abgestimmt.',
      ],
    },
    faq: [
      {
        q: 'Muss ich eine Beteiligung im Ausland melden, wenn sie keine Erträge bringt?',
        a: 'Anzeigepflichten knüpfen an den Erwerb und die Höhe der Beteiligung an, nicht an den Ertrag. Ob eine Pflicht besteht, richtet sich nach den konkreten Umständen und wird geprüft.',
      },
      {
        q: 'Wie erfährt das Finanzamt von ausländischen Konten?',
        a: 'Zahlreiche Staaten übermitteln Kontoinformationen im Rahmen eines automatischen Informationsaustauschs. Die Angaben werden mit den Erklärungen abgeglichen. Abweichungen führen häufig zu Rückfragen.',
      },
      {
        q: 'Brauchen kleine Unternehmen eine Verrechnungspreisdokumentation?',
        a: 'Die Anforderungen sind größenabhängig und knüpfen an Umsatz- und Transaktionsschwellen an. Ob sie im Einzelfall greifen, wird anhand der tatsächlichen Zahlen geprüft.',
      },
    ],
    related: [
      'internationales-steuerrecht/unternehmen-mit-auslandsbezug',
      'internationales-steuerrecht/doppelbesteuerungsabkommen',
      'unternehmen/laufende-steuerberatung',
    ],
    cta: {
      heading: 'Pflichten prüfen lassen',
      body: 'Beschreiben Sie die Auslandsaktivität und seit wann sie besteht. Daraus ergibt sich, welche Pflichten zu prüfen sind.',
    },
  },

  {
    slug: 'internationales-steuerrecht/international-mobile-personen',
    hub: 'internationales-steuerrecht',
    navLabel: 'International mobile Personen',
    eyebrow: 'Beratung für international mobile Personen',
    h1: 'Ein Umzug über die Grenze\nist auch ein steuerlicher Vorgang.',
    lead: 'Zuzug, Wegzug, Entsendung oder Arbeit aus mehreren Ländern verändern die steuerliche Lage — häufig ab einem bestimmten Tag und nicht erst mit dem nächsten Steuerjahr.',
    seo: {
      intent:
        'Person zieht nach Deutschland, weg aus Deutschland oder arbeitet grenzüberschreitend und braucht Klarheit über die steuerlichen Folgen.',
      focus: 'Steuerberatung Zuzug Wegzug Deutschland',
      supporting: [
        'Entsendung Steuern Beratung München',
        'Grenzgänger Steuerberatung München',
        'Wegzugsbesteuerung Anteile GmbH',
        'Homeoffice Ausland Steuer Arbeitgeber',
      ],
      title: 'Beratung für international mobile Personen | J. Hodzic',
      description:
        'Zuzug, Wegzug, Entsendung und Tätigkeit in mehreren Staaten: steuerliche Folgen und notwendige Schritte rechtzeitig klären.',
      index: true,
    },
    situation: {
      heading: 'Vier typische Wege',
      body: [
        'Zuzug: Mit der Begründung eines Wohnsitzes in Deutschland beginnt regelmäßig die unbeschränkte Steuerpflicht. Bestehende Einkünfte und Vermögenswerte im Herkunftsland sind dann einzuordnen.',
        'Wegzug: Hier kann bereits der Wegzug selbst steuerliche Folgen auslösen — insbesondere bei Anteilen an Kapitalgesellschaften. Diese Frage sollte vor dem Umzug geklärt werden, nicht danach.',
        'Entsendung: Bei einer befristeten Tätigkeit im Ausland ist zu klären, welcher Staat den Arbeitslohn besteuern darf und welches Sozialversicherungsrecht gilt. Beides folgt unterschiedlichen Regelwerken.',
        'Arbeit aus mehreren Staaten: Wird dauerhaft aus dem Ausland gearbeitet, kann das auch für den Arbeitgeber Folgen haben.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      items: [
        'Personen, die nach Deutschland ziehen und ihre Ausgangslage klären möchten',
        'Personen, die Deutschland verlassen, insbesondere mit Beteiligungen an Gesellschaften',
        'Entsandte Beschäftigte und ihre Arbeitgeber',
        'Grenzgänger mit regelmäßigem Wechsel zwischen zwei Staaten',
        'Beschäftigte, die dauerhaft aus dem Ausland arbeiten möchten',
        'Arbeitgeber, die die Folgen einer Tätigkeit im Ausland beurteilen müssen',
      ],
    },
    scope: {
      heading: 'Welche Punkte geklärt werden',
      items: [
        {
          label: 'Zeitpunkte',
          text: 'Ab welchem Tag welche Steuerpflicht besteht und wie ein Jahr aufgeteilt wird, in dem sich der Status ändert.',
        },
        {
          label: 'Wegzugsfolgen',
          text: 'Prüfung, ob der Wegzug eine Besteuerung stiller Reserven in Anteilen auslöst, und welche Möglichkeiten hinsichtlich Stundung oder Rückkehr bestehen.',
        },
        {
          label: 'Arbeitslohn',
          text: 'Zuordnung des Arbeitslohns nach Arbeitstagen und Abkommensregeln sowie Prüfung des Lohnsteuerabzugs.',
        },
        {
          label: 'Sozialversicherung',
          text: 'Hinweis auf die getrennte Beurteilung: Die Zuordnung im Sozialversicherungsrecht folgt eigenen Regeln und kann von der steuerlichen Zuordnung abweichen.',
        },
        {
          label: 'Vorbereitung',
          text: 'Welche Nachweise vor dem Umzug gesichert werden sollten — insbesondere Bewertungen, Aufenthaltsnachweise und Vertragsunterlagen.',
        },
      ],
    },
    needed: {
      heading: 'Welche Angaben benötigt werden',
      items: [
        'geplantes oder erfolgtes Umzugsdatum und Zielstaat',
        'Beteiligungen an Kapitalgesellschaften mit Anschaffungsdatum und Höhe',
        'Arbeitsvertrag, bei Entsendung die Entsendevereinbarung',
        'Aufstellung der Arbeitstage je Staat',
        'Angaben zu Immobilien und weiteren Einkünften',
      ],
    },
    boundaries: {
      heading: 'Was nicht Teil der Beratung ist',
      body: [
        'Aufenthalts- und Arbeitserlaubnisrecht, Sozialversicherungsverfahren und die steuerliche Beurteilung nach dem Recht des anderen Staates sind nicht Gegenstand des Mandats. Wo eine dieser Fragen den Fall bestimmt, wird das benannt.',
      ],
    },
    faq: [
      {
        q: 'Wann sollte ich vor einem Wegzug beraten werden?',
        a: 'Bevor der Umzug vollzogen ist. Bei Anteilen an Kapitalgesellschaften kann der Wegzug selbst der steuerlich maßgebliche Vorgang sein; nach dem Umzug ist der Sachverhalt bereits verwirklicht.',
      },
      {
        q: 'Ich arbeite für ein deutsches Unternehmen aus dem Ausland. Was ist zu beachten?',
        a: 'Zu prüfen ist, welcher Staat den Arbeitslohn besteuern darf, ob der Lohnsteuerabzug anzupassen ist und welche Folgen sich für den Arbeitgeber ergeben können. Sinnvoll ist eine Klärung, bevor die Tätigkeit dauerhaft so ausgeübt wird.',
      },
      {
        q: 'Gilt die steuerliche Beurteilung auch für die Sozialversicherung?',
        a: 'Nein. Beide Bereiche folgen eigenen Regeln und können zu unterschiedlichen Ergebnissen kommen. Die sozialversicherungsrechtliche Zuordnung ist gesondert zu klären.',
      },
    ],
    related: [
      'internationales-steuerrecht/grenzueberschreitende-sachverhalte',
      'internationales-steuerrecht/doppelbesteuerungsabkommen',
      'unternehmen/lohnbuchhaltung',
    ],
    cta: {
      heading: 'Umzug oder Entsendung besprechen',
      body: 'Nennen Sie Zielstaat, geplanten Zeitpunkt und ob Beteiligungen an Gesellschaften bestehen.',
    },
  },

  {
    slug: 'internationales-steuerrecht/unternehmen-mit-auslandsbezug',
    hub: 'internationales-steuerrecht',
    navLabel: 'Unternehmen mit Auslandsbezug',
    eyebrow: 'Beratung für Unternehmen mit Auslandsbezug',
    h1: 'Auslandsgeschäft beginnt selten mit einer Entscheidung.\nEs beginnt mit einem Auftrag.',
    lead: 'Der erste Kunde im Ausland, die erste Mitarbeiterin dort, das erste Lager oder Büro: Jeder dieser Schritte kann steuerliche Pflichten in einem weiteren Staat auslösen — und in Deutschland zusätzliche Anforderungen.',
    seo: {
      intent:
        'Unternehmen arbeitet mit Auslandsbezug und will die steuerlichen Folgen in Deutschland und die Risiken einer Betriebsstätte klären.',
      focus: 'Steuerberatung Unternehmen Auslandsbezug München',
      supporting: [
        'Betriebsstätte Ausland Steuerberater',
        'Reverse Charge Beratung München',
        'Umsatzsteuer Ausland Unternehmen München',
        'Verrechnungspreise Mittelstand Beratung',
      ],
      title: 'Unternehmen mit Auslandsbezug — Steuerberatung | Jasmina Hodzic',
      description:
        'Betriebsstätte, Umsatzsteuer über die Grenze, Quellensteuer und Leistungsbeziehungen in der Gruppe — steuerliche Begleitung des Auslandsgeschäfts.',
      index: true,
    },
    situation: {
      heading: 'Womit es meist anfängt',
      body: [
        'Ein Unternehmen erbringt Leistungen für Kunden in einem anderen Staat und stellt Rechnungen ohne Umsatzsteuer — ohne geprüft zu haben, ob das zutrifft. Ein Vertriebsmitarbeiter arbeitet fest im Ausland. Waren werden dort gelagert. Eine Tochtergesellschaft erhält Leistungen von der Muttergesellschaft, ohne dass eine Vereinbarung existiert.',
        'Jede dieser Konstellationen ist beherrschbar, wenn sie früh erkannt wird. Werden sie erst in einer Prüfung sichtbar, geht es meist um mehrere Jahre gleichzeitig.',
      ],
    },
    forWhom: {
      heading: 'Für wen die Beratung geeignet ist',
      items: [
        'Unternehmen mit Kunden oder Lieferanten im Ausland',
        'Unternehmen mit Beschäftigten, die im Ausland tätig sind',
        'Unternehmensgruppen mit Leistungsbeziehungen zwischen verbundenen Gesellschaften',
        'Unternehmen, die eine Niederlassung oder Tochtergesellschaft planen',
        'Unternehmen, die grenzüberschreitend Lizenzen, Zinsen oder Dividenden zahlen oder erhalten',
      ],
    },
    scope: {
      heading: 'Welche Fragen geprüft werden',
      items: [
        {
          label: 'Betriebsstätte',
          text: 'Prüfung, ob eine Tätigkeit im Ausland eine Betriebsstätte begründet — mit der Folge, dass ein Teil des Gewinns dort zu besteuern und abzugrenzen ist.',
        },
        {
          label: 'Umsatzsteuer über die Grenze',
          text: 'Beurteilung des Leistungsorts, der Steuerschuldnerschaft und der Rechnungsangaben sowie möglicher Registrierungspflichten im Ausland.',
        },
        {
          label: 'Quellensteuer',
          text: 'Behandlung von Zahlungen für Lizenzen, Zinsen oder Dienstleistungen, einschließlich Entlastungs- und Erstattungsverfahren.',
        },
        {
          label: 'Leistungen in der Gruppe',
          text: 'Prüfung, ob Leistungsbeziehungen dem Fremdvergleich entsprechen, vereinbart und dokumentiert sind.',
        },
        {
          label: 'Struktur',
          text: 'Einordnung, welche Form für eine Auslandsaktivität in Betracht kommt und welche steuerlichen Folgen damit verbunden sind.',
        },
        {
          label: 'Deutsche Pflichten',
          text: 'Zusammenstellung der Anzeige-, Erklärungs- und Dokumentationspflichten, die in Deutschland zu erfüllen sind.',
        },
      ],
    },
    needed: {
      heading: 'Welche Unterlagen benötigt werden',
      items: [
        'Beschreibung der Auslandsaktivität und ihres zeitlichen Umfangs',
        'Verträge mit ausländischen Kunden, Lieferanten oder verbundenen Unternehmen',
        'Angaben zu Personal im Ausland und dessen Aufgaben',
        'Angaben zu Räumen, Lagern oder technischen Einrichtungen im Ausland',
        'Struktur der Unternehmensgruppe mit Beteiligungsverhältnissen',
      ],
    },
    boundaries: {
      heading: 'Was im Ausland zu klären bleibt',
      body: [
        'Registrierungen, Erklärungen und Verfahren nach ausländischem Recht sind dort zu erfüllen und erfordern eine Beratung im jeweiligen Staat. Die Kanzlei beurteilt die deutsche Seite und die Abkommensfragen und arbeitet mit der dortigen Beratung zusammen.',
      ],
    },
    faq: [
      {
        q: 'Wann entsteht eine Betriebsstätte im Ausland?',
        a: 'Wenn eine feste Geschäftseinrichtung vorliegt, über die eine Tätigkeit ausgeübt wird, oder wenn eine Person dort mit entsprechender Vollmacht dauerhaft für das Unternehmen handelt. Die Abgrenzung hängt vom Einzelfall und vom anwendbaren Abkommen ab.',
      },
      {
        q: 'Dürfen Rechnungen an ausländische Kunden ohne Umsatzsteuer gestellt werden?',
        a: 'Das hängt von der Art der Leistung, dem Status des Empfängers und dem Leistungsort ab. Die Beurteilung sollte vor der Rechnungsstellung erfolgen, weil eine Korrektur nachträglich aufwendig ist.',
      },
      {
        q: 'Was ist bei Leistungen zwischen verbundenen Unternehmen zu beachten?',
        a: 'Sie müssen dem Fremdvergleich entsprechen, vertraglich vereinbart und je nach Größenordnung dokumentiert sein. Fehlt die Dokumentation, kann die Finanzverwaltung schätzen und Zuschläge festsetzen.',
      },
    ],
    related: [
      'internationales-steuerrecht/compliance-und-reporting',
      'unternehmen/steuerplanung',
      'unternehmen/laufende-steuerberatung',
    ],
    cta: {
      heading: 'Auslandsgeschäft prüfen lassen',
      body: 'Beschreiben Sie, was im Ausland geschieht, seit wann und mit welchen Beteiligten.',
    },
  },
]
