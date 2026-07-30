/**
 * BHS-Landingpage.
 *
 * Status: vollständig aufgebaut, aber NICHT veröffentlicht.
 * Freigabe über `confirmations.bhsPagePublished` und `confirmations.languagesBhs`.
 * Solange die Freigabe fehlt, ist die Seite auf `noindex` gesetzt, nicht in der
 * Sitemap enthalten und nicht in der Navigation verlinkt.
 *
 * Sprachvariante: Die Seite ist durchgehend in einer Variante geschrieben
 * (bosnische Ijekavica: „gdje“, „vrijeme“, „razumijete“, „prije“). Es wird
 * innerhalb der Seite nicht zwischen bosnischen, kroatischen und serbischen
 * Formen gewechselt. Der Wortlaut folgt der Vorgabe des Auftraggebers.
 *
 * Vor Veröffentlichung ist eine fachliche Durchsicht durch eine
 * muttersprachliche Person mit steuerlichem Verständnis erforderlich
 * (siehe docs/08-bestaetigen-checklist.md).
 *
 * Sprachauszeichnung: Das <html>-Element dieser Route trägt lang="bs".
 * Deutsche Fachbegriffe im Text werden einzeln mit lang="de" markiert, damit
 * Screenreader sie korrekt aussprechen.
 */

export const bhsPage = {
  locale: 'bs',
  hero: {
    eyebrow: 'Porezno savjetovanje u Njemačkoj',
    h1: ['Porezi u Njemačkoj.', 'Jasno objašnjeni.'],
    lead: 'Vodite firmu, radite samostalno ili trebate pomoć u vezi sa privatnim poreznim pitanjem? Pomažemo vam da razumijete obaveze, uredite procese i na vrijeme prepoznate odluke koje mogu imati poreske posljedice.',
    supporting: 'Stručno. Lično. Digitalno.',
    primaryCta: { label: 'Pošaljite upit', href: '/bhs#upit' },
    secondaryCta: { label: 'Pronađite odgovarajuću uslugu', href: '/bhs#usluge' },
    credentialLine: 'Jasmina Hodzic — Steuerberaterin · Wirtschaftsjuristin · LL.M. · M.A. Taxation',
    credentialNote: 'Zvanje „Steuerberaterin“ je u Njemačkoj zakonom zaštićeno.',
  },

  services: {
    id: 'usluge',
    heading: 'Šta možemo razjasniti zajedno?',
    items: [
      {
        title: 'Za firme i poduzetnike',
        text: 'Knjigovodstvo, obračun plata, godišnji obračuni, porezne prijave i planiranje posmatramo kao povezane dijelove vašeg poslovanja.',
        href: '/unternehmen',
        hrefLabel: 'Detaljnije na njemačkom',
      },
      {
        title: 'Za privatna lica',
        text: 'Porezne prijave i privatna pitanja objašnjavamo razumljivo i obrađujemo na osnovu vaše konkretne situacije.',
        href: '/privatpersonen/einkommensteuer',
        hrefLabel: 'Detaljnije na njemačkom',
      },
      {
        title: 'Međunarodna porezna pitanja',
        text: 'Kada su prihodi, prebivalište, imovina ili poslovanje povezani sa više država, potrebno je pažljivo provjeriti koji propisi i sporazumi se primjenjuju.',
        href: '/internationales-steuerrecht',
        hrefLabel: 'Detaljnije na njemačkom',
      },
      {
        title: 'Nasljeđivanje i pokloni',
        text: 'Pravovremeno planiranje ostavlja više prostora da se razmotre porezne posljedice i porodični ili poslovni ciljevi.',
        href: '/privatpersonen/erbschaft-und-schenkung',
        hrefLabel: 'Detaljnije na njemačkom',
      },
      {
        title: 'Osnivanje firme u Njemačkoj',
        text: 'Porezna organizacija treba biti dio osnivanja od početka, a ne tek nakon prve obaveze ili pisma Finanzamta.',
        href: '/unternehmen-gruenden',
        hrefLabel: 'Detaljnije na njemačkom',
        requires: 'companyFormationService' as const,
      },
    ],
  },

  philosophy: {
    heading: ['Ne trebate znati svaki paragraf.', 'Trebate razumjeti šta on znači za vas.'],
    body: 'Naš zadatak nije da složene propise učinimo još složenijim. Važno je da razumijete koje obaveze postoje, koje informacije nedostaju i koji je sljedeći korak.',
  },

  /**
   * Kurzes Glossar. Es erklärt deutsche Begriffe, die in Behördenschreiben
   * vorkommen — und übersetzt sie nicht bloß, weil die Übersetzung allein
   * nichts erklärt.
   */
  glossary: {
    heading: 'Njemački pojmovi koje ćete sretati',
    intro:
      'Ove riječi se ne prevode, jer se tako pišu u dokumentima. Važno je znati šta znače kada ih vidite u pismu.',
    items: [
      {
        term: 'Finanzamt',
        text: 'Poreska uprava. Nadležnost zavisi od mjesta prebivališta ili sjedišta firme.',
      },
      {
        term: 'Steuer-Identifikationsnummer (Steuer-ID)',
        text: 'Lični poreski identifikacioni broj. Ne šaljite ga putem obrasca za kontakt ni običnom e-poštom.',
      },
      {
        term: 'Steuerbescheid',
        text: 'Poreska odluka. Sadrži rok — poslije njegovog isteka pravni lijek u pravilu više nije moguć.',
      },
      {
        term: 'Einkommensteuer',
        text: 'Porez na dohodak fizičkih lica.',
      },
      {
        term: 'Umsatzsteuer / Vorsteuer',
        text: 'Porez na dodatu vrijednost i pravo na odbitak pretporeza.',
      },
      {
        term: 'Lohnsteuer',
        text: 'Porez na plate koji poslodavac obračunava i uplaćuje.',
      },
      {
        term: 'Buchhaltung',
        text: 'Knjigovodstvo. Osnov za sve kasnije obračune i prijave.',
      },
      {
        term: 'Jahresabschluss',
        text: 'Godišnji obračun, odnosno finansijski izvještaj firme.',
      },
      {
        term: 'Erbschaft- und Schenkungsteuer',
        text: 'Porez na nasljeđe i poklon. Postoji i obaveza prijave, neovisno o tome da li će porez biti obračunat.',
      },
      {
        term: 'Freibetrag',
        text: 'Neoporezivi dio. Kod nasljeđa i poklona zavisi od srodstva.',
      },
      {
        term: 'Doppelbesteuerungsabkommen (DBA)',
        text: 'Sporazum o izbjegavanju dvostrukog oporezivanja. Određuje koja država ima pravo oporezivanja — ne smanjuje porez automatski.',
      },
      {
        term: 'Betriebsprüfung',
        text: 'Poreska kontrola u firmi.',
      },
    ],
  },

  form: {
    id: 'upit',
    heading: 'Kratko nam opišite svoju situaciju.',
    intro:
      'Za prvi kontakt dovoljno je nekoliko rečenica: o čemu se radi, koja godina je u pitanju i koje su države uključene.',
    confidentiality:
      'Molimo vas da putem ovog obrasca ne šaljete Steuer-ID, porezna rješenja ili druge povjerljive dokumente. Nakon prvog kontakta dobit ćete informacije o sigurnom slanju dokumentacije.',
    cta: 'Sigurno pošaljite upit',
    /** Beschriftungen des Formulars in der Seitensprache. */
    labels: {
      anliegen: 'Vrsta upita',
      name: 'Ime i prezime',
      email: 'E-mail',
      telefon: 'Telefon',
      unternehmen: 'Firma',
      weg: 'Željeni način kontakta',
      nachricht: 'Kratak opis',
      datenschutz: 'Saglasnost za obradu podataka',
      optional: 'nije obavezno',
      submit: 'Pošaljite upit',
      submitting: 'Šalje se …',
    },
    privacyLabel:
      'Pročitao/la sam izjavu o zaštiti podataka i pristajem na obradu mojih podataka radi obrade ovog upita.',
    privacyNote: 'Izjava o zaštiti podataka dostupna je na njemačkom jeziku.',
  },

  contact: {
    heading: 'Kontakt',
    hoursLabel: 'Radno vrijeme',
    addressLabel: 'Adresa',
    note: 'Termini po dogovoru.',
  },

  languageNote: {
    /** Nur nach Bestätigung. */
    confirmed: 'Savjetovanje je moguće na njemačkom i na bosanskom/hrvatskom/srpskom jeziku.',
  },

  legalNote:
    'Ova stranica služi za opću informaciju i ne predstavlja poresko savjetovanje u konkretnom slučaju. Obavezujuće su njemačke verzije pravnih tekstova (Impressum, Datenschutz).',

  seo: {
    intent:
      'BHS-sprachige Person in Deutschland sucht eine Steuerkanzlei, mit der sie in ihrer Sprache sprechen kann.',
    focus: 'porezni savjetnik Njemačka',
    supporting: [
      'porezni savjetnik München',
      'knjigovodstvo Njemačka',
      'poreska prijava Njemačka',
      'Steuerberaterin Bosnisch München',
    ],
    title: 'Porezno savjetovanje u Njemačkoj | Kanzlei Jasmina Hodzic',
    description:
      'Porezi u Njemačkoj, jasno objašnjeni: za firme, samostalne djelatnosti i privatna lica. Kancelarija u Münchenu.',
    index: false,
  },
} as const
