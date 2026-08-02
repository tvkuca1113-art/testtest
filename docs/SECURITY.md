# Sigurnosna kontrolna lista

Stanje na dan objave MVP-a. Stavke označene ❌ ili ⚠️ su svjesno odgođene i
navedene su ovdje da ne budu iznenađenje.

## Izolacija podataka

- [x] Svaka poslovna tabela ima `org_id`; to je jedina osa izolacije
- [x] RLS uključen na **svim** tabelama (`0002_rls.sql`)
- [x] `FORCE ROW LEVEL SECURITY` na osjetljivim tabelama — čak ni vlasnik
      tabele ne zaobilazi politike
- [x] Politike koriste `SECURITY DEFINER` funkcije sa fiksiranim `search_path`
      (izbjegava beskonačnu rekurziju na `memberships`)
- [x] `org_id` se **nikada** ne uzima od klijenta — izvodi se iz sesije
      (`src/server/auth.ts`)
- [x] Server dodatno filtrira po `org_id` uz RLS (dvostruka odbrana)
- [x] Pogledi koriste `security_invoker = on`, pa se primjenjuju politike
      pozivaoca, ne vlasnika pogleda
- [x] `anon` uloga nema pristup nijednoj tabeli
- [x] Automatski regresijski testovi izolacije (`npm run test:db`)

## Autentikacija i ovlaštenja

- [x] E-mail/lozinka preko Supabase Auth — nema vlastite kriptografije
- [x] `getUser()` (validira JWT na serveru) umjesto `getSession()` (vjeruje kolačiću)
- [x] Sesija se osvježava u middlewareu; neprijavljeni se preusmjeravaju
- [x] Uloge: `owner` upravlja postavkama, dobavljačima, korisnicima i naplatom;
      `member` radi svakodnevni posao
- [x] Provjera uloge na serveru (`requireOwner`), ne samo skrivanjem dugmadi
- [x] Okidač u bazi sprječava uklanjanje posljednjeg vlasnika
- [x] Preusmjeravanje nakon prijave prihvata samo relativne putanje
      (nema open redirect)
- [ ] ⚠️ Dvofaktorska autentikacija — nije u MVP-u
- [ ] ⚠️ Ograničenje broja pokušaja prijave — oslanja se na Supabase zadane
      vrijednosti; za produkciju provjerite Auth Rate Limits

## Rukovanje datotekama

- [x] Dozvoljeni samo `.csv` i `.xlsx`
- [x] Provjera **magičnih bajtova**, ne samo ekstenzije (ZIP potpis za XLSX,
      OLE potpis odbija `.xls`)
- [x] `.csv` koji je zapravo ZIP je odbijen
- [x] Ograničenje veličine (8 MB) i broja redova (20.000)
- [x] Naziv datoteke se sanitizira (uklanja `../`, kontrolne znakove)
- [x] **Izvorne datoteke se ne čuvaju nigdje** — obrada je u memoriji
- [x] Pregled reda se briše iz baze čim se uvoz završi
- [x] Korisnik može obrisati uvoz i sve cijene koje je donio

## Zaštita izvoza

- [x] Zaštita od formula injection: ćelije koje počinju sa `=`, `+`, `-`, `@`,
      tabom ili CR dobijaju prefiks `'`
- [x] Legitimni negativni brojevi se **ne** kvare
- [x] Ispravno CSV citiranje (razdjelnik, navodnici, novi redovi)
- [x] UTF-8 BOM da Excel na Windowsu ispravno pročita dijakritike
- [x] Testirano protiv `=cmd|'/c calc'!A1` i `=HYPERLINK(...)`

## Validacija ulaza

- [x] Svaki server action i route handler validira Zod shemom
- [x] Novčane vrijednosti prolaze kroz `parseDecimal`; neispravna vrijednost
      **odbija red**, ne postaje 0
- [x] EAN se prihvata samo sa ispravnom kontrolnom cifrom
- [x] Termin pretrage se čisti od PostgREST `or` razdjelnika
- [x] UUID-ovi se validiraju prije upotrebe
- [x] Mapiranje kolona se provjerava protiv stvarnog broja kolona u datoteci
- [x] Zaglavlje pri obradi mora odgovarati zaglavlju pri pregledu

## Tajne

- [x] `ANTHROPIC_API_KEY` samo na serveru; `ai.ts` ima `import 'server-only'`
- [x] `SUPABASE_SERVICE_ROLE_KEY` koristi samo seed skripta
- [x] `.env.local` u `.gitignore`
- [x] Nijedna tajna nije u izvornom kodu
- [x] `.env.example` sadrži samo nazive i objašnjenja, bez vrijednosti

## AI

- [x] Isključen po zadanom, po organizaciji
- [x] Šalju se samo naziv, brend, jedinica mjere, pakovanje —
      **nikad cijene, nazivi dobavljača ni cijele datoteke**
- [x] Najviše 5 kandidata i 25 poziva po uvozu
- [x] Odgovor prolazi Zod validaciju; sve drugo se odbacuje
- [x] Indeks kandidata se provjerava (model ne može pokazati izvan liste)
- [x] Pouzdanost se ograničava ispod praga automatskog prihvatanja
- [x] Kvar AI-ja nikada ne prekida uvoz
- [x] Podaci se ne koriste za treniranje modela (navedeno u obavijesti o privatnosti)

## Zaglavlja i transport

- [x] `X-Content-Type-Options: nosniff`
- [x] `X-Frame-Options: DENY`
- [x] `Referrer-Policy: strict-origin-when-cross-origin`
- [x] `Permissions-Policy` bez kamere, mikrofona i lokacije
- [x] HTTPS je obavezan na Vercelu
- [x] `robots: noindex` — privatni alat
- [ ] ⚠️ Content-Security-Policy nije podešen. Next.js inline skripte traže
      nonce; planirano za sljedeću verziju.

## Zapisi i revizija

- [x] `audit_events` bilježi ko je šta promijenio
- [x] Revizijski zapisi sadrže samo identifikatore i brojeve — **nikad** nazive
      proizvoda, cijene ni sadržaj datoteka
- [x] `analytics_events` su interni brojači, bez vanjskog servisa
- [x] Serverski `console.error` ne ispisuje sadržaj cjenovnika
- [ ] ⚠️ Revizijski zapisi se ne arhiviraju automatski

## Ograničenje broja zahtjeva

- [x] Mjesečna kvota uvoza po paketu (efektivno ograničava skupu operaciju)
- [x] Ograničenje AI poziva po uvozu
- [ ] ⚠️ Nema ograničenja po IP adresi. Za produkciju uključite Vercel Firewall
      ili Supabase Auth rate limits.

## Poznate ranjivosti zavisnosti

`npm audit` prijavljuje 3 visoke, sve unutar internog stabla Next.js-a
(`postcss`, `sharp`). Nisu ispravljive bez vraćanja Next.js-a na verziju 9, što
bi bilo znatno gore. Prati se uz svaku nadogradnju Next.js-a.

Paket `xlsx` sa npm-a je **namjerno izbjegnut** — ima neispravljene ranjivosti
(prototype pollution, ReDoS). Koristi se ExcelJS.

## Prije komercijalnog nastupa

1. Uključite potvrdu e-maila
2. Postavite Content-Security-Policy
3. Uključite Vercel Firewall / rate limiting
4. Uključite Point-in-Time Recovery na Supabase-u (traži Pro plan)
5. Neka pravnik pregleda obavijest o privatnosti, uslove korištenja i ugovor o
   obradi podataka — vidi [LEGAL.md](LEGAL.md)
6. Razmislite o vanjskom sigurnosnom pregledu ako radite sa većim klijentima
