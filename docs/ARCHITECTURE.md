# Arhitektura

## 1. Pretpostavke o proizvodu

Ove pretpostavke oblikuju sve tehničke odluke. Ako se pokažu netačnim,
arhitektura se mijenja — zato su ovdje napisane eksplicitno.

1. **Korisnik ima 3–15 dobavljača i 500–20.000 artikala.** To je dovoljno malo
   da cijeli katalog stane u memoriju jednog zahtjeva. Zato nema potrebe za
   redovima poslova, keširanjem ili pretraživačkim indeksima.
2. **Cjenovnici stižu rijetko** — sedmično do mjesečno. Uvoz nije operacija
   koja se dešava stalno, pa smije trajati desetak sekundi.
3. **Isti dobavljač šalje datoteku iste strukture.** Zato se raspored kolona
   pamti po dobavljaču i ponovo koristi.
4. **Korisnik nije programer.** Svaka poruka o grešci mora reći šta konkretno
   uraditi. Nema tehničkog žargona u sučelju.
5. **Podaci su povjerljivi.** Cjenovnik sa ugovorenim rabatima je poslovna
   tajna. Zato se izvorne datoteke uopšte ne čuvaju.
6. **Osnivač nema vremena za administraciju servera.** Sve mora raditi na
   upravljanim servisima sa besplatnim nivoom.

## 2. Pregled arhitekture

```
     Preglednik
         │  HTTPS
         ▼
   ┌───────────────────────────────────────────────┐
   │  Next.js na Vercelu                           │
   │                                               │
   │  middleware.ts   osvježava sesiju, štiti rute │
   │                                               │
   │  Server Components ──── čitaju podatke        │
   │  Server Actions    ──── pišu podatke          │
   │  Route Handlers    ──── upload datoteka, CSV  │
   │         │                                     │
   │         ▼                                     │
   │  src/server/*   jedini sloj koji zna za bazu  │
   │         │                                     │
   │         ▼                                     │
   │  src/lib/*      čista logika, bez I/O         │
   └─────────┬─────────────────────────────────────┘
             │ postgres protokol (anon ključ + RLS)
             ▼
   ┌───────────────────────────────────────────────┐
   │  Supabase                                     │
   │    PostgreSQL + Row Level Security            │
   │    Auth (e-mail/lozinka)                      │
   └───────────────────────────────────────────────┘

   Opcionalno, samo sa servera, samo za nesigurna poklapanja:
   Anthropic API  ◄──── naziv + brend + JM + pakovanje (bez cijena)
```

### Tri sloja, jedno pravilo

| Sloj | Smije | Ne smije |
|---|---|---|
| `src/lib/**` | čista logika, matematika, normalizacija | dodirnuti bazu, mrežu ili sat |
| `src/server/**` | čitati i pisati bazu, zvati Anthropic | računati novac na svoju ruku |
| `src/app/**` | prikazivati podatke | računati novac, primati `org_id` od klijenta |

Ovo je razlog zašto se cijela poslovna logika može testirati bez baze — i
zašto 206 testova izvršava tačno onaj kod koji radi u produkciji.

## 3. Model podataka

```
auth.users ──1:1── profiles
     │
     └──< memberships >── organizations ──┬──< suppliers ──< imports ──< import_rows
                                          │        │            │
                                          │        │            └──< supplier_offers
                                          │        │                       │
                                          │        └──< supplier_products ─┘
                                          │                    │
                                          │                    └──> master_products
                                          │                             ▲
                                          ├──< master_products ─────────┘
                                          ├──< match_rules
                                          ├──< column_mappings
                                          ├──< exchange_rates
                                          ├──< price_history
                                          ├──< purchase_orders ──< purchase_order_items
                                          ├──< audit_events
                                          └──< analytics_events
```

### Ključne odluke

**`org_id` na svakoj tabeli.** Jedna osa izolacije. Svaka RLS politika provjerava
samo nju. Nema složenih lanaca `JOIN`-ova u politikama.

**`supplier_products` vs `supplier_offers`.**
`supplier_products` je *identitet* artikla kod dobavljača — stabilan kroz uvoze,
nosi odluku o poklapanju. `supplier_offers` je *snimak cijene* iz jednog uvoza.
Tačno jedna ponuda po artiklu ima `is_current = true` (osigurano parcijalnim
jedinstvenim indeksom). Ovo razdvajanje je razlog zašto brisanje uvoza ne briše
potvrđena poklapanja.

**`match_rules` je odvojen od `supplier_products`.** Pravilo preživi brisanje
uvoza i ponovno kreiranje artikla. To je trajna vrijednost koju korisnik gradi.

**NUMERIC svuda, nikad float.** Jedinične cijene imaju 6 decimala (cijena po
metru cijevi od 4 m to zahtijeva), ukupni iznosi 2.

**`cost_breakdown` kao JSONB uz svaku ponudu.** Korisnik u svakom trenutku može
vidjeti tačno kako je broj nastao. Bez toga bi aplikacija bila crna kutija koja
tvrdi da zna cijenu.

## 4. Strategija poklapanja

Pet slojeva, redom. Prvi koji da pouzdan odgovor pobjeđuje.

| Sloj | Metod | Pouzdanost | Napomena |
|---|---|---|---|
| 2 | sačuvano korisničko pravilo (šifra) | 1.00 | **prvo se provjerava** — ljudska odluka nadjačava sve |
| 2 | sačuvano korisničko pravilo (naziv) | 0.99 | |
| 1 | identičan EAN | 1.00 | kontrolna cifra se provjerava |
| 1 | identičan kataloški broj | 0.97 | 0.70 ako se brend razlikuje |
| 1 | šifra dobavljača = interna šifra | 0.90 | |
| 3 | identičan naziv nakon normalizacije | 0.93 | |
| 4 | sličnost tokena + tvrde provjere | 0–0.92 | |
| 5 | Anthropic API | ≤ prag − 0.01 | **nikad automatski** |

### Zašto sloj 4 nije samo "sličnost teksta"

Cijev 20 mm i cijev 25 mm dijele skoro sve riječi. Čista tekstualna sličnost bi
ih spojila. Zato su atributi **tvrde provjere**, ne mekani signali:

| Sukob | Gornja granica pouzdanosti |
|---|---|
| različit promjer (fi20 vs fi25) | 0.40 |
| različite dimenzije (20x3.4 vs 25x4.2) | 0.40 |
| različit kataloški broj | 0.35 |
| različit EAN | 0.30 |
| različit brend | 0.50 |
| različita klasa pritiska (PN20 vs PN16) | 0.50 |
| nema zajedničke mjere u nazivu | 0.80 |

Dodatno: ako dva kandidata imaju gotovo isti rezultat (razlika < 0.05), stavka
**nikada** ne ide u automatsko poklapanje, bez obzira koliko je apsolutni
rezultat visok. Dvosmislenost je dvosmislenost.

### Sloj 5 — granice za AI

- Poziva se samo za stavke u zoni nesigurnosti, najviše 25 puta po uvozu.
- Šalje se **samo** naziv, brend, jedinica mjere i pakovanje — nikad cijene,
  nikad nazivi dobavljača, nikad cijele datoteke.
- Odgovor mora proći Zod validaciju; sve drugo se odbacuje.
- Pouzdanost se ograničava ispod praga automatskog prihvatanja, pa AI vezu
  **uvijek** mora potvrditi čovjek.
- Svaki neuspjeh (nema ključa, timeout, neispravan odgovor) samo znači da
  stavka ostaje na ručnom pregledu. Uvoz se završava normalno.

## 5. Sigurnosni model

**Dvostruka odbrana.** Autorizacija se provjerava dva puta, nezavisno:

1. **Na serveru** (`src/server/auth.ts`): `org_id` se **nikad** ne uzima od
   klijenta. Izvodi se iz sesije korisnika pri svakom zahtjevu.
2. **U bazi** (RLS): čak i da server pogriješi, PostgreSQL neće vratiti tuđi red.

RLS koristi dvije `SECURITY DEFINER` funkcije, `is_org_member` i `is_org_owner`.
To nije udobnost — politika nad tabelom `memberships` koja i sama čita
`memberships` bi se beskonačno rekurzirala.

`supabase/tests/01_rls_isolation.sql` sadrži regresijske testove koji dokazuju
izolaciju nad stvarnim PostgreSQL-om. Pokreću se sa `npm run test:db`.

Detalji: [SECURITY.md](SECURITY.md).

## 6. Tok uvoza

```
korisnik bira dobavljača i datoteku
        │
        ▼
POST /api/uvoz/pregled ─── provjeri kvotu paketa
        │                  provjeri potpis datoteke (nije .xls, nije ZIP-lažni-CSV)
        │                  otkrij razdjelnik i kodiranje
        │                  parsiraj do 20.000 redova
        │                  predloži mapiranje kolona (ili učitaj sačuvano)
        │                  upozori ako je identična datoteka već uvezena
        ▼
korisnik potvrdi mapiranje
        │
        ▼
POST /api/uvoz/obrada ──── ponovo pošalji istu datoteku
        │                  provjeri da je zaglavlje isto kao pri pregledu
        │                  validiraj svaki red (Zod + decimal)
        │                  odbij redove bez cijene / sa neispravnom cijenom
        │                  otkrij duplikate unutar datoteke
        │                  poklopi sa katalogom (slojevi 1–4)
        │                  opcionalno: AI za nesigurne (sloj 5)
        │                  po potrebi kreiraj nove proizvode
        │                  obračunaj efektivnu cijenu za svaku ponudu
        │                  zapiši ponude, istoriju cijena, odbijene redove
        ▼
sažetak + link na red za pregled
```

### Zašto se datoteka šalje dva puta

Namjerno se **ne čuva** između koraka:

- cjenovnik sa rabatima je poslovna tajna, a najsigurnije mjesto za nju je
  nikakvo;
- uklanja zavisnost o Supabase Storage i njegovim politikama;
- uklanja potrebu za čišćenjem napuštenih uploada.

Cijena je ponovno slanje iste datoteke. Uz ograničenje od 8 MB to je prihvatljivo.

## 7. Redoslijed implementacije

Ovim redom je projekat i građen, i ovim redom ga treba čitati:

1. `src/lib/money.ts` → `units.ts` → `cost.ts` — temelj, sve ostalo ovisi o njemu
2. `src/lib/normalize.ts` → `similarity.ts` → `matching/` — mehanizam poklapanja
3. `src/lib/import/` — parsiranje i validacija
4. `supabase/migrations/` — šema, RLS, pogledi
5. `src/server/` — sloj koji spaja logiku sa bazom
6. `src/app/` — sučelje
7. `tests/`, `scripts/`, `docs/`

## 8. Najveći rizici

| Rizik | Vjerovatnoća | Posljedica | Ublažavanje |
|---|---|---|---|
| **Poklapanje daje lažno pozitivne rezultate** i korisnik naruči pogrešan artikal | srednja | vrlo visoka — gubi povjerenje odmah | tvrde provjere atributa, dvosmislenost nikad ne ide automatski, samo potvrđena poklapanja ulaze u narudžbenicu |
| **Efektivna cijena je pogrešna** zbog jedinice mjere | srednja | vrlo visoka | `inferBaseUnit` odbija nagađati kad je naziv dvosmislen; upozorenje pri nespojivim jedinicama; obračun je vidljiv korak-po-korak |
| Datoteke stvarnih dobavljača su gore od očekivanog (spojene ćelije, više zaglavlja, podnaslovi) | **visoka** | srednja | odbijeni redovi se preuzimaju kao CSV; treba validirati sa stvarnim datotekama prije nego se doda još funkcija |
| Uvoz od 20.000 redova pređe vremensko ograničenje Vercel funkcije | niska | srednja | sve je grupisano po 500 redova; `maxDuration` je 300 s; ako se pokaže nedovoljnim, granica se spušta na 10.000 redova |
| Korisnik ne razumije razliku neto/bruto i unese pogrešno | srednja | visoka | postavka po dobavljaču, vidljiva u obračunu, upozorenje na neuobičajenu promjenu hvata posljedicu |
| Free tier Supabase pauzira projekat zbog neaktivnosti | srednja | niska | dokumentovano u COSTS.md; Pro plan je 25 $/mj |

## 9. Šta ovo čini odbranjivim

Chatbot može jednom uporediti dva cjenovnika. Ono što ne može:

- pamtiti da je **ovaj** korisnik potvrdio da je "TP-1001" isto što i "IT-PPR-020";
- reći šta se promijenilo od prošlog mjeseca;
- znati koja je ciljana marža za **ovaj** artikal;
- složiti narudžbenicu po dobavljaču sa tačnim sumama;
- ponoviti sve to za deset minuta kad stigne novi cjenovnik.

Vrijednost raste sa svakim uvozom i svakom potvrdom. To je jedina prava
odbrana ovog proizvoda.
