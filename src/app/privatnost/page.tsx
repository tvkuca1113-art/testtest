import type { Metadata } from 'next';
import Link from 'next/link';
import { bs } from '@/i18n';

export const metadata: Metadata = { title: 'Obavijest o privatnosti' };

/**
 * Plain-language privacy notice. This is NOT legal advice and is not a
 * guarantee of GDPR compliance — see docs/LEGAL.md for what a lawyer must
 * review before commercial launch.
 */
export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <p className="mb-6 text-sm">
        <Link href="/" className="text-brand-600 hover:underline">
          ← {bs.appName}
        </Link>
      </p>

      <h1 className="text-2xl font-semibold text-ink-900">Obavijest o privatnosti i obradi podataka</h1>
      <p className="mt-2 text-sm text-ink-500">Posljednja izmjena: verzija MVP-a.</p>

      <section className="mt-8 flex flex-col gap-4 text-sm leading-relaxed">
        <h2 className="text-lg font-semibold text-ink-900">Koje podatke prikupljamo</h2>
        <ul className="list-disc pl-5">
          <li>
            <strong>Podaci o računu:</strong> e-mail adresa i, opcionalno, ime i prezime. Lozinke čuva Supabase
            Auth u kriptografski heširanom obliku; mi ih nikada ne vidimo.
          </li>
          <li>
            <strong>Poslovni podaci:</strong> nazivi dobavljača, artikli, cijene, rabati, zalihe i narudžbenice koje
            unesete ili uvezete.
          </li>
          <li>
            <strong>Tehnički zapisi:</strong> zapisi o radnjama u aplikaciji (ko je i kada potvrdio poklapanje,
            obrisao uvoz i slično) i interni brojači korištenja.
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-ink-900">Šta NE radimo</h2>
        <ul className="list-disc pl-5">
          <li>Ne koristimo vaše cjenovnike za treniranje bilo kakvih modela.</li>
          <li>Ne prodajemo i ne dijelimo vaše podatke sa drugim korisnicima ili trećim stranama radi marketinga.</li>
          <li>Ne šaljemo cijele datoteke vanjskim servisima.</li>
          <li>Ne čuvamo učitane datoteke — obrađujemo ih u memoriji i spremamo samo rezultat obrade.</li>
        </ul>

        <h2 className="text-lg font-semibold text-ink-900">Odvojenost podataka</h2>
        <p>
          Svaki podatak pripada tačno jednoj organizaciji. Pristup je ograničen na nivou baze podataka
          (PostgreSQL row-level security) i dodatno provjeren na serveru pri svakom zahtjevu. Korisnici jedne
          organizacije ne mogu vidjeti podatke druge.
        </p>

        <h2 className="text-lg font-semibold text-ink-900">AI pomoć (opcionalno)</h2>
        <p>
          AI pomoć pri poklapanju proizvoda je <strong>isključena po zadanom</strong> i uključuje se ručno u
          Postavkama. Kada je uključena i kada sistem ne može sigurno prepoznati proizvod, Anthropic API-ju se šalju
          isključivo:
        </p>
        <ul className="list-disc pl-5">
          <li>naziv artikla dobavljača i naziva do pet kandidata iz vašeg kataloga,</li>
          <li>brend, jedinica mjere i količina u pakovanju.</li>
        </ul>
        <p>
          <strong>Nikada se ne šalju</strong> cijene, rabati, nazivi dobavljača, nazivi organizacije, podaci o
          korisnicima ni cijele datoteke. AI prijedlog nikada se ne primjenjuje automatski — uvijek ga potvrđujete
          vi. AI možete potpuno isključiti, i aplikacija u potpunosti radi bez nje.
        </p>

        <h2 className="text-lg font-semibold text-ink-900">Gdje se podaci čuvaju</h2>
        <p>
          Podaci se čuvaju u Supabase (PostgreSQL) instanci, u regionu koji odabere vlasnik instalacije. Aplikacija
          se izvršava na Vercel infrastrukturi.
        </p>

        <h2 className="text-lg font-semibold text-ink-900">Brisanje podataka</h2>
        <p>
          Pojedinačni uvoz možete obrisati u odjeljku Uvoz cjenovnika, čime nestaju i sve cijene koje je taj uvoz
          donio. Cijelu organizaciju sa svim podacima možete trajno obrisati u Postavkama → Opasna zona. Brisanje je
          nepovratno.
        </p>

        <h2 className="text-lg font-semibold text-ink-900">Vaša odgovornost</h2>
        <p>
          Učitavanjem cjenovnika potvrđujete da imate pravo koristiti te podatke i da vas ugovor sa dobavljačem u
          tome ne ograničava. Cjenovnici često sadrže ugovorne uslove koji su povjerljivi. Ne učitavajte datoteke
          koje sadrže lične podatke (npr. spiskove kupaca).
        </p>

        <h2 className="text-lg font-semibold text-ink-900">Pravna napomena</h2>
        <p className="rounded border border-warn-200 bg-warn-50 p-3 text-warn-700">
          Ovaj tekst je informativan opis onoga što aplikacija tehnički radi. On <strong>nije</strong> pravni
          dokument i <strong>ne predstavlja garanciju usklađenosti</strong> sa GDPR-om, Zakonom o zaštiti ličnih
          podataka BiH ili bilo kojim drugim propisom. Prije komercijalnog nastupa potrebno je da pravnik pregleda i
          dopuni ovaj dokument, uslove korištenja i ugovor o obradi podataka.
        </p>
      </section>
    </main>
  );
}
