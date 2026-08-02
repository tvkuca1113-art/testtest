# Postavljanje — korak po korak

Ovo uputstvo pretpostavlja **da nikada niste programirali**. Svaki korak je
napisan doslovno. Ako nešto ne radi, pogledajte "Česti problemi" na kraju.

Ukupno vrijeme: **oko 45 minuta.**

---

## Šta vam treba

- Računar sa Windowsom, macOS-om ili Linuxom
- Internet
- E-mail adresa
- **Nula konvertibilnih maraka** — sve u ovom uputstvu koristi besplatne nivoe

---

## Korak 1 — Instalirajte Node.js

Node.js je program koji pokreće aplikaciju na vašem računaru.

1. Otvorite <https://nodejs.org>
2. Preuzmite verziju označenu **LTS** (velika zelena dugmad)
3. Pokrenite preuzeti fajl i klikajte "Next / Dalje" do kraja
4. Otvorite terminal:
   - **Windows:** pritisnite tipku Windows, ukucajte `powershell`, otvorite
   - **macOS:** pritisnite Cmd + razmak, ukucajte `terminal`, otvorite
   - **Linux:** Ctrl + Alt + T
5. Ukucajte i pritisnite Enter:

```bash
node --version
```

Trebate vidjeti broj kao `v22.11.0`. Ako vidite grešku, Node nije instaliran —
ponovite korake 2 i 3 i **ponovo otvorite terminal**.

> Potrebna je verzija **20 ili novija**.

---

## Korak 2 — Preuzmite aplikaciju

U terminalu:

```bash
cd Desktop
git clone <adresa-vašeg-repozitorija> cjeniksync
cd cjeniksync
npm install
```

Zadnja naredba traje 1–2 minute i preuzima biblioteke.

> Ako `git` ne postoji, instalirajte ga sa <https://git-scm.com/downloads>,
> ili preuzmite ZIP sa GitHuba i raspakujte na Desktop.

---

## Korak 3 — Napravite Supabase projekat

Supabase je baza podataka. Besplatni nivo je dovoljan za prvih nekoliko
korisnika.

1. Otvorite <https://supabase.com> i kliknite **Start your project**
2. Prijavite se (najlakše preko GitHub računa)
3. Kliknite **New project**
4. Popunite:
   - **Name:** `cjeniksync`
   - **Database Password:** kliknite **Generate a password** i **odmah je
     sačuvajte** u menadžer lozinki. Trebat će vam za backup.
   - **Region:** `Central EU (Frankfurt)` — najbliži BiH
5. Kliknite **Create new project** i sačekajte 1–2 minute

---

## Korak 4 — Kreirajte tabele

1. U Supabase projektu, u lijevom meniju kliknite **SQL Editor**
2. Kliknite **New query**
3. Na svom računaru otvorite fajl `supabase/migrations/0001_schema.sql`
   (bilo kojim uređivačem teksta — Notepad je dovoljan)
4. Označite **sav** tekst (Ctrl+A / Cmd+A), kopirajte (Ctrl+C)
5. Zalijepite u Supabase SQL Editor i kliknite **Run** (ili Ctrl+Enter)
6. Trebate vidjeti **Success. No rows returned**

Ponovite isto, **tim redom**, za:

- `supabase/migrations/0002_rls.sql`
- `supabase/migrations/0003_views_and_rpc.sql`

> **Redoslijed je bitan.** 0002 očekuje tabele iz 0001, 0003 očekuje funkcije
> iz 0002.

**Provjera:** u lijevom meniju kliknite **Table Editor**. Trebate vidjeti tabele
`organizations`, `suppliers`, `master_products`, `supplier_offers` i ostale.

---

## Korak 5 — Kopirajte ključeve

1. U Supabase-u kliknite ikonu zupčanika (**Project Settings**) dolje lijevo
2. Otvorite **Data API** (u starijim verzijama: **API**)
3. Trebaju vam tri vrijednosti:

| Naziv u Supabase-u | Ide u varijablu |
|---|---|
| **Project URL** | `NEXT_PUBLIC_SUPABASE_URL` |
| **anon public** ključ | `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| **service_role** ključ | `SUPABASE_SERVICE_ROLE_KEY` |

> `service_role` ključ je kao lozinka administratora baze. **Nikada** ga ne
> stavljajte u varijablu koja počinje sa `NEXT_PUBLIC_`, ne šaljite ga nikome i
> ne objavljujte ga na GitHub.

4. Na svom računaru, u folderu `cjeniksync`, napravite kopiju fajla
   `.env.example` i nazovite je `.env.local`:

```bash
cp .env.example .env.local
```

(Na Windowsu u PowerShellu: `copy .env.example .env.local`)

5. Otvorite `.env.local` u uređivaču teksta i zamijenite vrijednosti onima iz
   Supabase-a. Rezultat izgleda ovako:

```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefghijk.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIs...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIs...
ANTHROPIC_API_KEY=
```

6. Sačuvajte fajl.

> `.env.local` je već u `.gitignore` i neće završiti na GitHubu.

---

## Korak 6 — Isključite potvrdu e-maila (samo za testiranje)

Da biste odmah mogli testirati, bez čekanja e-maila:

1. U Supabase-u: **Authentication → Sign In / Providers → Email**
2. Isključite **Confirm email**
3. Kliknite **Save**

> **Prije nego pustite prave korisnike, ovo obavezno vratite na uključeno.**

---

## Korak 7 — Pokrenite aplikaciju

```bash
npm run samples
npm run dev
```

Otvorite <http://localhost:3000> u pregledniku.

Prva naredba je napravila demo cjenovnike u folderu `samples/`.

---

## Korak 8 — Prvi prolaz kroz aplikaciju

1. Kliknite **Registracija**, unesite e-mail i lozinku (najmanje 8 znakova)
2. Unesite naziv firme, ostavite valutu **BAM**, kliknite **Kreiraj organizaciju**
3. Otvorite **Dobavljači** → **Dodaj dobavljača**:
   - Naziv: `Termo Plus d.o.o.` → Sačuvaj
   - Naziv: `Instal Trade d.o.o.`, valuta **EUR**, rabat **18**,
     transport **3**, i **uključite** "Cijene u cjenovniku sadrže PDV" → Sačuvaj
   - Naziv: `Balkan Instalacije` → Sačuvaj
4. Otvorite **Uvoz cjenovnika**:
   - dobavljač `Termo Plus d.o.o.`, datoteka
     `samples/dobavljac-a-termo-plus.csv` → **Dalje**
   - provjerite mapiranje (već je popunjeno), **ostavite uključeno**
     "Kreiraj nove proizvode" → **Pokreni uvoz**
5. Ponovite za `Instal Trade` sa `dobavljac-b-instal-trade.xlsx` —
   ovaj put **isključite** "Kreiraj nove proizvode"
6. Ponovite za `Balkan Instalacije` sa `dobavljac-c-balkan.xlsx`, također
   isključeno kreiranje
7. Otvorite **Poklapanja** i potvrdite stavke koje čekaju pregled
8. Otvorite **Poređenje** — ista PPR cijev sada ima tri uporedive cijene po metru

Detaljno uputstvo za svakodnevni rad: [UPUTSTVO.md](UPUTSTVO.md).

---

## Alternativa: demo podaci jednom naredbom

Umjesto koraka 8 možete napuniti sve odjednom:

```bash
npm run seed
```

Kreira demo korisnika (`demo@cjeniksync.ba` / `DemoLozinka123!`), organizaciju,
tri dobavljača, katalog i dva kruga cjenovnika sa stvarnom istorijom cijena.

> Skripta koristi `service_role` ključ i **briše** postojeću demo organizaciju
> pri svakom pokretanju. Ne pokrećite je na produkcijskom projektu.

---

## Korak 9 (opcionalno) — Anthropic API

AI se koristi **samo** za nesigurna poklapanja i aplikacija radi bez njega.
Preskočite ovaj korak ako ne želite trošak.

1. Otvorite <https://console.anthropic.com>
2. Otvorite račun i dodajte kredit (minimum je oko 5 $)
3. **API Keys** → **Create Key** → kopirajte ključ (počinje sa `sk-ant-`)
4. Zalijepite u `.env.local`:

```
ANTHROPIC_API_KEY=sk-ant-...
```

5. Restartujte `npm run dev` (Ctrl+C pa ponovo)
6. U aplikaciji: **Postavke** → uključite "AI pomoć" → **Sačuvaj**

> Ključ se koristi isključivo na serveru. Nikada ne stiže do preglednika.
> Bez `ANTHROPIC_API_KEY`, opcija u Postavkama je bez efekta i nesigurne stavke
> normalno idu na ručni pregled.

---

## Provjera da sve radi

```bash
npm test        # 206 testova, svi moraju proći
npm run build   # produkcijski build, bez grešaka
```

---

## Česti problemi

**`npm: command not found`**
Node.js nije instaliran ili terminal nije ponovo otvoren nakon instalacije.
Zatvorite terminal, otvorite novi, probajte `node --version`.

**`Nedostaje varijabla okruženja NEXT_PUBLIC_SUPABASE_URL`**
Fajl `.env.local` ne postoji, prazan je, ili je u pogrešnom folderu.
Mora biti u istom folderu gdje je `package.json`.

**`relation "public.organizations" does not exist`**
Migracije nisu pokrenute, ili nisu pokrenute redom. Vratite se na Korak 4.

**Registracija kaže "Provjerite e-mail" i ne mogu dalje**
Potvrda e-maila je uključena. Ili isključite je (Korak 6), ili otvorite e-mail
i kliknite link.

**Uvoz kaže "Datoteka ima ekstenziju .xlsx ali njen sadržaj nije Excel"**
Datoteka je vjerovatno CSV preimenovan u .xlsx, ili je oštećena. Otvorite je u
Excelu i snimite ponovo kao **Excel Workbook (.xlsx)**.

**Uvoz kaže "Stari .xls format nije podržan"**
Otvorite datoteku u Excelu → **Sačuvaj kao** → izaberite **.xlsx** ili **.csv**.

**Cijene su besmisleno velike ili male**
Skoro uvijek jedinica mjere ili pakovanje. Otvorite **Proizvodi**, provjerite
"Osnovna jedinica" tog artikla. Kad je promijenite, aplikacija automatski
ponovo obračuna sve ponude i to vam javi.

**Port 3000 je zauzet**
Pokrenite `npm run dev -- -p 3001` i otvorite <http://localhost:3001>.
