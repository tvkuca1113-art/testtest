# Objava na Vercel

Vrijeme: **oko 15 minuta.** Besplatni Hobby plan je dovoljan za validaciju.

## Preduslovi

- Kod je na GitHubu (privatni repozitorij je u redu)
- Supabase projekat postoji i migracije su primijenjene ([SETUP.md](SETUP.md))

## Korak 1 — Povežite repozitorij

1. Otvorite <https://vercel.com> i prijavite se GitHub računom
2. **Add New… → Project**
3. Pronađite repozitorij `cjeniksync` i kliknite **Import**
4. Vercel sam prepoznaje Next.js. **Ne mijenjajte** Build Command ni Output
   Directory.

## Korak 2 — Unesite varijable okruženja

Prije nego kliknete Deploy, otvorite **Environment Variables** i dodajte:

| Ime | Vrijednost | Okruženja |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL iz Supabase-a | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public ključ | Production, Preview, Development |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role ključ | **samo Production** |
| `ANTHROPIC_API_KEY` | ključ, ili ostavite prazno | **samo Production** |
| `ANTHROPIC_MODEL` | `claude-haiku-4-5-20251001` | opcionalno |

> `SUPABASE_SERVICE_ROLE_KEY` aplikacija u radu **ne koristi** — treba samo
> `npm run seed`. Ako ne planirate pokretati seed na produkciji, slobodno ga
> izostavite. Manje tajni na serveru je bolje.

## Korak 3 — Deploy

Kliknite **Deploy**. Build traje 1–3 minute. Dobit ćete adresu oblika
`https://cjeniksync-xyz.vercel.app`.

## Korak 4 — Podesite Supabase Auth za novu adresu

Bez ovoga prijava neće raditi na objavljenoj adresi.

1. Supabase → **Authentication → URL Configuration**
2. **Site URL:** vaša Vercel adresa
3. **Redirect URLs:** dodajte:
   - `https://vasa-adresa.vercel.app/**`
   - `http://localhost:3000/**` (da lokalni razvoj i dalje radi)
4. **Save**

## Korak 5 — Uključite potvrdu e-maila

Ako ste je isključili tokom razvoja:

**Authentication → Sign In / Providers → Email → Confirm email → uključeno.**

Bez ovoga bilo ko može otvoriti račun sa tuđim e-mailom.

## Korak 6 — Vlastita domena (opcionalno)

1. Kupite domenu (npr. `cjeniksync.ba`)
2. Vercel → **Settings → Domains → Add**
3. Unesite domenu i slijedite DNS upute
4. **Vratite se na Korak 4** i dodajte novu domenu u Supabase Redirect URLs

## Provjera nakon objave

- [ ] Otvara se početna stranica
- [ ] Registracija radi i stiže e-mail za potvrdu
- [ ] Prijava radi
- [ ] Kreiranje organizacije radi
- [ ] Uvoz demo cjenovnika prolazi
- [ ] Poređenje prikazuje cijene
- [ ] Izvoz CSV-a se preuzima
- [ ] Odjava radi

## Ograničenja koja treba znati

**Trajanje funkcije.** Hobby plan ograničava serverless funkciju na 60 sekundi.
Ruta `/api/uvoz/obrada` traži do 300 s (`maxDuration`), što zahtijeva **Pro
plan (20 $/mj)**. Na Hobby planu vrlo veliki uvozi mogu biti prekinuti.

Ako ostajete na Hobby planu, smanjite granicu redova:

```ts
// src/lib/import/parse.ts
export const MAX_ROWS = 5_000;
```

**Veličina zahtjeva.** Vercel ograničava tijelo zahtjeva na 4.5 MB.
Aplikacija dozvoljava 8 MB datoteke, pa datoteke između 4.5 i 8 MB neće proći
na Vercelu. Uskladite ako želite da poruka o grešci bude tačna:

```ts
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
```

**Hladan start.** Prvi zahtjev nakon perioda neaktivnosti traje 1–3 sekunde.

## Automatske objave

Svaki `git push` na glavnu granu pokreće novu produkcijsku objavu.
Svaki push na drugu granu pravi preview adresu.

Vraćanje na prethodnu verziju: Vercel → **Deployments** → izaberite raniju →
**⋯ → Promote to Production**.
