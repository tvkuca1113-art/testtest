# Pravne obaveze prije komercijalnog nastupa

> **Ovaj dokument nije pravni savjet.** Napisao ga je programski tim da
> naznači šta mora pregledati pravnik. Ne oslanjajte se na njega kao na
> pravno mišljenje.

## Šta aplikacija tehnički radi

Ovo su činjenice koje pravnik treba da zna:

| Pitanje | Odgovor |
|---|---|
| Koji lični podaci se obrađuju? | e-mail adresa, opcionalno ime i prezime korisnika |
| Gdje su podaci? | Supabase (PostgreSQL), region bira vlasnik instalacije; aplikacija na Vercelu |
| Šalje li se išta trećim stranama? | samo uz uključenu AI pomoć: naziv artikla, brend, jedinica mjere i pakovanje idu Anthropicu |
| Šalju li se cijene vanjskim servisima? | **ne, nikada** |
| Čuvaju li se učitane datoteke? | **ne** — obrađuju se u memoriji |
| Koriste li se podaci za treniranje modela? | **ne** |
| Postoji li brisanje podataka? | da — pojedinačni uvoz i cijela organizacija, u aplikaciji |
| Postoji li revizijski trag? | da, `audit_events` |

## Šta MORA pregledati pravnik

### 1. Obavijest o privatnosti
Trenutni tekst (`/privatnost`) je iskren tehnički opis, **ali nije pravni
dokument**. Pravnik mora dodati:
- pravni osnov obrade (ugovor, legitiman interes)
- identitet i kontakt voditelja obrade
- period čuvanja podataka, **uključujući sigurnosne kopije**
- prava ispitanika i način ostvarivanja
- podatke o prenosu izvan EU (Anthropic je u SAD-u)

### 2. Uslovi korištenja
Ne postoje. Trebaju najmanje:
- opis usluge i dostupnost
- odgovornost korisnika za podatke koje učitava
- ograničenje odgovornosti za poslovne odluke donesene na osnovu aplikacije
- uslovi otkazivanja i sudbina podataka nakon prestanka pretplate

### 3. Ugovor o obradi podataka
Ako korisnici učitavaju bilo kakve lične podatke (npr. ime kontakt osobe
dobavljača), vi ste izvršilac obrade i ugovor je obavezan.

### 4. Podugovarači
Popis mora biti javan i uključivati barem: Supabase, Vercel, Anthropic (ako je
AI uključen), i eventualni servis za e-mail.

### 5. Prenos podataka izvan EU
Anthropic i Vercel su američke kompanije. Ako se pozivate na GDPR, treba
odgovarajući mehanizam prenosa (standardne ugovorne klauzule).

### 6. Propisi Bosne i Hercegovine
Zakon o zaštiti ličnih podataka BiH ima vlastite obaveze, uključujući moguću
prijavu zbirke Agenciji za zaštitu ličnih podataka. Provjerite kod domaćeg
pravnika.

## Šta aplikacija NE tvrdi

Eksplicitno, da ne bi bilo nesporazuma:

- **Ne** tvrdi da je usklađena sa GDPR-om
- **Ne** tvrdi da je usklađena sa Zakonom o zaštiti ličnih podataka BiH
- **Ne** daje računovodstveni ni poreski savjet
- **Ne** garantuje tačnost cijena — one dolaze iz datoteka koje korisnik učita
- **Ne** garantuje ispravnost poklapanja proizvoda; zato postoji ručni pregled

## Preporuka

Za fazu validacije sa 5–10 firmi, uz jasno napisano da je riječ o ranoj verziji,
rizik je nizak. **Prije prve naplate** angažujte pravnika za tačke 1–4.
Orijentaciono, u BiH je to nekoliko stotina KM — uklapa se u budžet nakon prvih
plaćenih pretplata.
