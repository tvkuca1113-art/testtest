# Testiranje

## Sve odjednom

```bash
npm test
```

Očekivano: **206 testova, svi prolaze**, za oko 1.5 sekundi.

## Pojedinačno

```bash
npm test -- tests/cost.test.ts          # jedan fajl
npm test -- -t "VAT"                    # testovi čiji naziv sadrži "VAT"
npm run test:watch                      # ponovo pokreće na svaku izmjenu
npm run test:coverage                   # izvještaj o pokrivenosti (coverage/)
```

## Šta je pokriveno

| Fajl | Testova | Šta dokazuje |
|---|---|---|
| `tests/money.test.ts` | 17 | decimalna aritmetika bez greške zaokruživanja; parsiranje `1.234,56`, `1,234.56`, `12,50 KM`, `(5,5)` |
| `tests/cost.test.ts` | 30 | PDV (uključen/isključen), rabat, pakovanje, konverzija jedinica, konverzija valuta, transport, marže, preporučena cijena, najjeftiniji dobavljač |
| `tests/units.test.ts` | 12 | normalizacija jedinica, konverzija unutar dimenzije, odbijanje konverzije između dimenzija |
| `tests/normalize.test.ts` | 20 | transliteracija BCS i ćirilice, normalizacija naziva, EAN kontrolna cifra, čišćenje naziva datoteke |
| `tests/matching.test.ts` | 22 | svih pet slojeva poklapanja, usmjeravanje u red za pregled, sačuvana pravila, granice za AI |
| `tests/import.test.ts` | 44 | prijedlog mapiranja (bs/hr/sr/en), validacija datoteka, razdjelnici, kodiranja, validacija redova, duplikati |
| `tests/csv-export.test.ts` | 17 | zaštita od formula injection, CSV escaping, BOM |
| `tests/purchase-orders.test.ts` | 15 | izbor dobavljača, grupisanje, sume, prelazi statusa |
| `tests/plans.test.ts` | 8 | ograničenja paketa i poruke |
| `tests/alerts.test.ts` | 15 | sva pravila upozorenja |
| `tests/workflow.test.ts` | 8 | **cijeli scenarij iz specifikacije, od datoteke do narudžbenice** |

### Najvažniji test

`tests/workflow.test.ts` provlači **stvarne** demo cjenovnike kroz **stvarni**
kod: parsira CSV i XLSX, predlaže mapiranje, validira redove, gradi katalog,
poklapa tri različito napisana zapisa iste PPR cijevi, obračunava efektivnu
cijenu u dvije valute i dvije jedinice, bira najjeftinijeg dobavljača, pravi
narudžbenicu i ponovo uvozi ažurirani cjenovnik.

To je test "definicije uspjeha MVP-a" iz specifikacije.

## Testovi baze i RLS-a

```bash
npm run test:db
```

Kreira privremenu bazu, primijeni sve migracije i pokrene
`supabase/tests/01_rls_isolation.sql`, koji dokazuje da:

- organizacija vidi samo svoje dobavljače, proizvode i cijene;
- upis u tuđu organizaciju je odbijen;
- član ne može mijenjati postavke, kurseve ni brisati organizaciju;
- posljednji vlasnik se ne može ukloniti ni degradirati;
- interna šifra i EAN su jedinstveni po organizaciji;
- postoji tačno jedna važeća ponuda po artiklu dobavljača;
- nepotvrđeno poklapanje **ne** ulazi u kolonu najjeftinijeg dobavljača;
- anonimni posjetilac ne vidi ništa.

**Preduslov:** lokalni PostgreSQL 14+ i `psql` u PATH-u.

```bash
# Ubuntu / Debian
sudo apt install postgresql

# macOS
brew install postgresql@16 && brew services start postgresql@16
```

Skripta koristi `PGHOST`, `PGPORT`, `PGUSER` ili `DATABASE_URL` ako su
postavljeni. Baza `cjeniksync_test` se **briše i ponovo kreira** pri svakom
pokretanju.

## Ručna provjera (10 minuta)

Vidi kontrolnu listu na kraju [ADMIN.md](ADMIN.md).

## Šta NIJE automatski testirano

Iskreno rečeno:

- **React komponente** — nema testova sučelja. Provjera je `npm run build`
  (tipovi) i ručna kontrolna lista.
- **Server actions protiv stvarne baze** — testira se čista logika i RLS
  odvojeno, ne i njihova kombinacija kroz HTTP.
- **Anthropic integracija** — testira se politika (`apply-ai.ts`) i validacija
  sheme, ali nema testa protiv stvarnog API-ja.
- **Vercel okruženje** — ograničenja trajanja funkcije i veličine zahtjeva
  vrijede tek u objavljenoj verziji.

Ovo su svjesne granice MVP-a, ne propust. Vidi [LIMITATIONS.md](LIMITATIONS.md).
