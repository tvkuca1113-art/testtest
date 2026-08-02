# Vodič za administratora

Za osobu koja održava instalaciju CjenikSync-a.

## Svakodnevno / sedmično

| Šta | Gdje | Koliko često |
|---|---|---|
| Greške pri objavi | Vercel → Deployments | pri svakoj izmjeni |
| Zauzeće baze | Supabase → Settings → Usage | sedmično |
| Neuspjeli uvozi | SQL upit ispod | sedmično |
| Sigurnosna kopija | vidi [BACKUP.md](BACKUP.md) | dnevno (automatski) |

## Korisni SQL upiti

Supabase → **SQL Editor**.

### Da li se korisnici vraćaju

Najvažniji upit u fazi validacije.

```sql
select
  date_trunc('week', created_at)::date as sedmica,
  count(distinct org_id) as aktivnih_organizacija
from public.analytics_events
where event in ('import_completed', 'comparison_viewed', 'purchase_order_created')
group by 1
order by 1 desc
limit 12;
```

### Lijevak korištenja

```sql
select event, count(*) as ukupno, count(distinct org_id) as organizacija
from public.analytics_events
group by event
order by ukupno desc;
```

### Neuspjeli uvozi

```sql
select i.created_at, o.name as organizacija, s.name as dobavljac,
       i.original_filename, i.status, i.error_message
from public.imports i
join public.organizations o on o.id = i.org_id
join public.suppliers s on s.id = i.supplier_id
where i.status in ('failed', 'partially_failed')
order by i.created_at desc
limit 50;
```

Ako se ista greška ponavlja kod više korisnika — to je greška u aplikaciji,
ne u njihovim datotekama.

### Koliko posla poklapanje stvarno uštedi

```sql
select
  count(*) filter (where match_status = 'auto_matched') as automatski,
  count(*) filter (where match_status = 'confirmed')    as potvrdio_korisnik,
  count(*) filter (where match_status = 'needs_review') as ceka_pregled,
  count(*) filter (where match_status = 'rejected')     as odbijeno,
  round(100.0 * count(*) filter (where match_status = 'auto_matched')
        / nullif(count(*), 0), 1) as postotak_automatskih
from public.supplier_products;
```

**Ovaj broj je zdravlje proizvoda.** Ako je postotak automatskih ispod 60 %,
korisnici rade previše ručno i vjerovatno će odustati.

### Najveće organizacije

```sql
select o.name, o.plan,
       (select count(*) from public.suppliers s where s.org_id = o.id) as dobavljaca,
       (select count(*) from public.master_products p where p.org_id = o.id) as proizvoda,
       (select count(*) from public.imports i where i.org_id = o.id) as uvoza,
       o.created_at::date as kreirana
from public.organizations o
order by proizvoda desc
limit 20;
```

### Revizijski trag za jednu organizaciju

```sql
select a.created_at, p.email, a.action, a.entity_type, a.metadata
from public.audit_events a
left join public.profiles p on p.id = a.actor_id
where a.org_id = 'UUID-ORGANIZACIJE'
order by a.created_at desc
limit 100;
```

## Administrativni zadaci

### Promjena paketa organizacije

```sql
update public.organizations
set plan = 'starter', plan_valid_until = '2026-12-31'
where name = 'Naziv firme';
```

### Reset lozinke korisnika

Supabase → **Authentication → Users** → pronađite korisnika →
**⋯ → Send password recovery**.

### Ručno dodavanje korisnika u organizaciju

Korisnik mora prvo sam otvoriti račun. Zatim vlasnik u aplikaciji:
**Postavke → Korisnici**. Ili SQL:

```sql
insert into public.memberships (org_id, user_id, role)
select o.id, u.id, 'member'
from public.organizations o, auth.users u
where o.name = 'Naziv firme' and u.email = 'osoba@firma.ba';
```

### Uvoz "visi" u statusu processing

Dešava se ako je funkcija prekinuta zbog vremenskog ograničenja.

```sql
update public.imports
set status = 'failed',
    error_message = 'Uvoz je prekinut zbog vremenskog ograničenja.'
where status = 'processing'
  and created_at < now() - interval '30 minutes';
```

Zatim recite korisniku da ponovi uvoz sa manjom datotekom, i razmislite o
prelasku na Vercel Pro.

## Kontrolna lista dima — 10 minuta

Prođite ovo nakon svake veće izmjene.

**Priprema**
```bash
npm run samples
```

| # | Radnja | Očekivano | ✓ |
|---|---|---|---|
| 1 | Otvorite `/registracija`, otvorite račun | preusmjerenje na kreiranje organizacije | ☐ |
| 2 | Kreirajte organizaciju, valuta BAM | otvara se Pregled | ☐ |
| 3 | Dodajte dobavljača `Termo Plus d.o.o.` | pojavi se u listi | ☐ |
| 4 | Dodajte `Instal Trade d.o.o.` — EUR, PDV uključen, rabat 18, transport 3 | sačuvano | ☐ |
| 5 | Dodajte `Balkan Instalacije` | sačuvano | ☐ |
| 6 | Uvezite `dobavljac-a-termo-plus.csv`, kreiranje proizvoda **uključeno** | 22 reda, 0 odbijenih, 22 nova proizvoda | ☐ |
| 7 | Provjerite mapiranje na koraku 2 | popunjeno automatski, bez ručnog rada | ☐ |
| 8 | Uvezite `dobavljac-b-instal-trade.xlsx`, kreiranje **isključeno** | većina redova poklopljena | ☐ |
| 9 | Uvezite `dobavljac-c-balkan.xlsx`, kreiranje **isključeno** | prijavljen 1 duplikat | ☐ |
| 10 | Otvorite **Poklapanja** | stavke imaju objašnjenje "Zašto" i pouzdanost | ☐ |
| 11 | Potvrdite jednu stavku sa uključenim "Zapamti odluku" | nestaje iz reda | ☐ |
| 12 | Otvorite **Poređenje**, nađite PPR cijev 20 | tri ponude, najjeftinija označena | ☐ |
| 13 | Kliknite "Prikaži obračun" na jednoj ponudi | vidi se 8 koraka izračuna | ☐ |
| 14 | Otvorite **Marže** | proizvodi ispod cilja, sa preporučenom cijenom | ☐ |
| 15 | **Narudžbenice → Nova**, unesite količine za 2 proizvoda | sažetak grupisan po dobavljaču | ☐ |
| 16 | Kreirajte narudžbenicu | otvara se detalj sa tačnim sumama | ☐ |
| 17 | Kliknite **Izvezi CSV** | preuzima se, otvara se u Excelu sa dijakritikama | ☐ |
| 18 | Kliknite **Verzija za ispis** → Ctrl+P | uredan ispis bez navigacije | ☐ |
| 19 | Uvezite `dobavljac-c-balkan-NOVI.xlsx` | mapiranje i pravila iskorišteni automatski | ☐ |
| 20 | Otvorite **Promjene cijena** | pumpa +38 % označena crveno kao neuobičajena | ☐ |
| 21 | Otvorite **Pregled** | brojači i upozorenja se slažu sa gornjim | ☐ |
| 22 | Odjavite se, pa otvorite `/poredjenje` | preusmjerenje na prijavu | ☐ |

**Provjera izolacije (obavezno prije objave):**

| # | Radnja | Očekivano | ✓ |
|---|---|---|---|
| 23 | Otvorite drugi račun i drugu organizaciju | Pregled je prazan | ☐ |
| 24 | Otvorite **Poređenje** i **Dobavljači** | ništa iz prve organizacije | ☐ |

## Kada nešto krene po zlu

**Aplikacija ne radi nakon objave**
Vercel → Deployments → zadnja objava → **Runtime Logs**. Najčešće je uzrok
varijabla okruženja koja nedostaje.

**Prijava ne radi na objavljenoj adresi**
Supabase → Authentication → URL Configuration. Site URL i Redirect URLs moraju
sadržavati stvarnu adresu.

**Sve je sporo**
Supabase → Reports → Query Performance. Ako je kriva `price_history`, obrišite
zapise starije od 24 mjeseca.

**Korisnik kaže "cijene su pogrešne"**
1. Otvorite taj proizvod u **Poređenju**
2. Kliknite **Prikaži obračun** na spornoj ponudi
3. Obračun pokazuje tačno gdje je greška — skoro uvijek je jedinica mjere,
   pakovanje ili postavka "cijene sadrže PDV" kod tog dobavljača

To je razlog zašto obračun uopšte postoji: nema svađe oko brojeva, samo se
pogleda korak koji ne valja.
