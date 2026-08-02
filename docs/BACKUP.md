# Sigurnosne kopije i brisanje podataka

## Šta treba čuvati

| Podatak | Gdje je | Ako se izgubi |
|---|---|---|
| Baza (sve poslovno) | Supabase PostgreSQL | **katastrofa** — sve nestaje |
| Korisnički računi | Supabase Auth | korisnici se ne mogu prijaviti |
| Izvorni kod | GitHub | ponovna objava nemoguća |
| Varijable okruženja | Vercel + vaš menadžer lozinki | aplikacija ne radi |
| Učitane datoteke | **ne čuvaju se** | ništa — namjerno |

## Automatske kopije

**Supabase Free:** bez automatskih kopija. Radite ručne, vidi ispod.

**Supabase Pro (25 $/mj):** dnevne kopije, čuvaju se 7 dana, plus
Point-in-Time Recovery (vraćanje na bilo koju sekundu unazad 7 dana).

> Čim imate prvog korisnika koji plaća, pređite na Pro. 25 $ mjesečno je
> jeftinije od jednog izgubljenog kataloga.

## Ručna kopija (Free nivo)

### Preduslov

Instalirajte PostgreSQL klijent (`pg_dump`):

```bash
# Ubuntu / Debian
sudo apt install postgresql-client

# macOS
brew install libpq && brew link --force libpq

# Windows: instalirajte PostgreSQL sa postgresql.org
```

### Preuzimanje connection stringa

Supabase → **Project Settings → Database → Connection string → URI**.
Zamijenite `[YOUR-PASSWORD]` lozinkom koju ste sačuvali pri kreiranju projekta.

### Naredba

```bash
pg_dump "postgresql://postgres:LOZINKA@db.PROJEKAT.supabase.co:5432/postgres" \
  --schema=public --schema=auth \
  --no-owner --no-privileges \
  --file="cjeniksync-$(date +%F).sql"
```

Rezultat je jedan `.sql` fajl. Za 1.000 proizvoda i nekoliko uvoza on je
nekoliko megabajta.

### Automatizacija (Linux/macOS)

Napravite `~/backup-cjeniksync.sh`:

```bash
#!/usr/bin/env bash
set -euo pipefail
DIR="$HOME/backups/cjeniksync"
mkdir -p "$DIR"
pg_dump "$CJENIKSYNC_DB_URL" --schema=public --schema=auth \
  --no-owner --no-privileges --file="$DIR/cjeniksync-$(date +%F).sql"
# Zadrži zadnjih 30 kopija
ls -1t "$DIR"/cjeniksync-*.sql | tail -n +31 | xargs -r rm --
echo "Kopija napravljena: $(date)"
```

```bash
chmod +x ~/backup-cjeniksync.sh
crontab -e
# dodajte red — svaki dan u 03:00
0 3 * * * CJENIKSYNC_DB_URL='postgresql://...' ~/backup-cjeniksync.sh
```

> **Kopiju držite i van svog računara** — vanjski disk ili šifrovani cloud
> folder. Kopija na istom disku koji se pokvari nije kopija.

## Vraćanje iz kopije

1. Napravite **novi** Supabase projekat (nikada ne pišite preko postojećeg dok
   ne provjerite da kopija radi)
2. Vratite podatke:

```bash
psql "postgresql://postgres:LOZINKA@db.NOVI-PROJEKAT.supabase.co:5432/postgres" \
  --file="cjeniksync-2026-03-01.sql"
```

3. Ažurirajte `NEXT_PUBLIC_SUPABASE_URL` i `NEXT_PUBLIC_SUPABASE_ANON_KEY` u
   Vercelu i ponovo objavite
4. Podesite **Authentication → URL Configuration** na novom projektu

> **Testirajte vraćanje barem jednom.** Kopija koju niste nikada vratili nije
> dokazana kopija.

## Brisanje podataka

### Korisnik briše jedan uvoz

**Uvoz cjenovnika → Istorija uvoza → Obriši**

Briše se: zapis o uvozu, sve cijene iz tog uvoza, izvještaj o odbijenim redovima.
Ostaje: artikli dobavljača, potvrđena poklapanja, sačuvana pravila, istorija
cijena iz drugih uvoza. Aplikacija zatim automatski ponovo označi koja je
ponuda važeća.

### Korisnik briše cijelu organizaciju

**Postavke → Opasna zona → Obriši organizaciju** (traži upisivanje naziva)

Briše se **sve** vezano za organizaciju, kaskadno kroz strane ključeve:
dobavljači, proizvodi, uvozi, cijene, istorija, narudžbenice, revizijski zapisi.
Nepovratno.

Korisnički račun ostaje — osoba se i dalje može prijaviti i kreirati novu
organizaciju.

### Zahtjev za brisanjem računa (GDPR "pravo na zaborav")

Aplikacija nema dugme za brisanje računa. Postupak je ručan:

1. Provjerite identitet podnosioca zahtjeva
2. Ako je vlasnik jedine organizacije, prvo obrišite organizaciju u aplikaciji
3. Supabase → **Authentication → Users** → pronađite korisnika → **Delete user**
4. Kaskada briše `profiles`, članstva i sve što je vezano za korisnika
5. Zapišite kada je i po čijem zahtjevu obrisano

> Kopije baze i dalje sadrže obrisane podatke dok ne isteknu. Ako se pozivate
> na GDPR, u obavijesti o privatnosti navedite period čuvanja kopija.
> Vidi [LEGAL.md](LEGAL.md).

## Kontrolna lista oporavka

Šta vam treba da vratite sve sa nule:

- [ ] Pristup GitHub repozitoriju
- [ ] Pristup Supabase računu
- [ ] Pristup Vercel računu
- [ ] Lozinka Supabase baze (u menadžeru lozinki)
- [ ] Zadnja `.sql` kopija
- [ ] Kopija `.env.local` vrijednosti (u menadžeru lozinki, **ne** u Gitu)
- [ ] Pristup registraru domene

Držite ovu listu popunjenu i provjerite je svakih šest mjeseci.
