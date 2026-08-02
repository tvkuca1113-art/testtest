# Naplata — trenutno stanje i kako je uključiti

## Trenutno stanje

Paketi i ograničenja **postoje i primjenjuju se**:

- definisani u `src/lib/plans.ts`
- provjeravaju se na serveru prije svakog kreiranja
  (`checkLimit` u akcijama i rutama)
- prikazuju se u **Postavke → Pretplata**

**Plaćanje nije integrisano.** Paket organizacije se mijenja ručno.

## Promjena paketa (ručno)

Supabase → **SQL Editor**:

```sql
update public.organizations
set plan = 'starter',            -- 'free' | 'starter' | 'business'
    plan_valid_until = '2026-12-31'
where name = 'Naziv firme';
```

Promjena vrijedi odmah — nema keširanja paketa.

## Paketi

| | Free | Starter | Business |
|---|---|---|---|
| Cijena (indikativno) | 0 € | 19 €/mj | 49 €/mj |
| Dobavljača | 2 | 5 | 15 |
| Proizvoda | 500 | 5.000 | 20.000 |
| Uvoza mjesečno | 2 | 20 | 100 |
| Korisnika | 1 | 2 | 10 |
| Istorija cijena | ✗ | ✓ | ✓ |
| Upozorenja o marži | ✗ | ✓ | ✓ |
| AI pomoć | ✗ | ✓ | ✓ |
| Narudžbenice | ✗ | ✓ | ✓ |
| Napredni izvještaji | ✗ | ✗ | ✓ |

Izmjena: `src/lib/plans.ts`. Ograničenja se odmah primjenjuju svuda.

## Zašto naplata nije u MVP-u

Osnivač je u Bosni i Hercegovini. Stripe **ne podržava** BiH kao zemlju
prodavca. Zato je jedini praktičan put **merchant of record** — servis koji
prodaje u svoje ime, obračunava PDV u EU i isplaćuje vam zaradu.

Osim toga: naplata ne smije kasniti razvoj proizvoda. Prvih nekoliko klijenata
može platiti fakturom, ručno.

## Opcije za kasnije

### Lemon Squeezy (preporučeno za početak)
- Merchant of record — rješava PDV u EU
- Podržava isplate u BiH preko Wisea
- Naknada: 5 % + 0,50 $ po transakciji
- Najjednostavnija integracija
- <https://lemonsqueezy.com>

### Paddle
- Merchant of record, zreliji za SaaS
- Naknada: 5 % + 0,50 $
- Traži odobrenje računa (nekoliko dana)
- <https://paddle.com>

### Ručno fakturisanje
- Za prvih 5–10 klijenata potpuno je u redu
- Nula naknada, nula integracije
- Paket mijenjate SQL naredbom iznad
- **Ovo je preporuka za fazu validacije**

## Gdje se integracija priključuje

Kod je pripremljen. Kada dođe vrijeme, treba tačno ovo:

### 1. Webhook ruta

Napravite `src/app/api/naplata/webhook/route.ts`:

```ts
// Skica — nije implementirano.
export async function POST(request: Request) {
  // 1. Provjerite potpis webhooka (HMAC iz zaglavlja).
  //    BEZ OVOGA bilo ko može nadograditi svoj paket.
  // 2. Validirajte tijelo Zod shemom.
  // 3. Mapirajte id proizvoda kod provajdera na 'free' | 'starter' | 'business'.
  // 4. Koristite service_role klijent (webhook nema korisničku sesiju):
  //      createServiceSupabase()
  //        .from('organizations')
  //        .update({ plan, plan_valid_until })
  //        .eq('id', orgId)
  // 5. Upišite audit_events zapis.
  // 6. Vratite 200 brzo; obradu koja traje odgodite.
}
```

### 2. Veza organizacije i pretplate

Dodajte migraciju:

```sql
alter table public.organizations
  add column billing_customer_id text,
  add column billing_subscription_id text;

create index organizations_billing_idx
  on public.organizations (billing_subscription_id)
  where billing_subscription_id is not null;
```

Webhook tada pronalazi organizaciju po `billing_subscription_id`.

### 3. Dugme za nadogradnju

U `src/components/settings-panels.tsx`, u kartici "Pretplata", zamijenite
informativno upozorenje linkom na checkout provajdera, sa `orgId` u
`custom_data` da ga webhook može pročitati.

### 4. Šta obraditi

| Događaj | Radnja |
|---|---|
| pretplata kreirana | postavi `plan`, `plan_valid_until` |
| pretplata ažurirana | ažuriraj `plan` |
| pretplata otkazana | ostavi paket do kraja perioda |
| period istekao | vrati na `free` |
| plaćanje nije uspjelo | obavijesti vlasnika, ostavi paket još 7 dana |

### 5. Sigurnosna pravila

- **Uvijek** provjerite potpis webhooka
- **Nikada** ne vjerujte `plan` vrijednosti iz preglednika
- Webhookovi stižu više puta — obrada mora biti idempotentna
- Zapišite svaku promjenu paketa u `audit_events`

## Šta uraditi prije naplate

1. Provjerite kod knjigovođe kako se u BiH knjiži prihod od merchant of record
2. Napišite uslove korištenja (vidi [LEGAL.md](LEGAL.md))
3. Definišite politiku povrata
4. Odlučite šta se dešava sa podacima kada pretplata istekne
   (preporuka: pristup samo za čitanje 30 dana, pa brisanje uz najavu)
