# Ograničenja MVP-a i odgođene funkcije

Namjerno napisano bez uljepšavanja. Ako nešto ne radi, bolje je da to pročitate
ovdje nego da otkrijete pred klijentom.

## Šta je testirano, a šta nije

**Testirano automatski (206 testova):** cjelokupna finansijska matematika,
mehanizam poklapanja, parsiranje CSV i XLSX datoteka, validacija redova, zaštita
izvoza, sume narudžbenica, ograničenja paketa, pravila upozorenja, i **cijeli
scenarij od datoteke do narudžbenice** (`tests/workflow.test.ts`).

**Testirano protiv stvarnog PostgreSQL-a:** sve migracije i izolacija podataka
između organizacija (`npm run test:db`).

**Nije automatski testirano:** React komponente, server actions kroz HTTP protiv
stvarne baze, stvarni Anthropic API, i ponašanje u Vercel okruženju.
Provjerava se ručno, kontrolnom listom u [ADMIN.md](ADMIN.md).

## Tehnička ograničenja

| Ograničenje | Vrijednost | Zašto |
|---|---|---|
| Veličina datoteke | 8 MB | memorija serverless funkcije; **na Vercelu je stvarna granica 4.5 MB** |
| Redova po uvozu | 20.000 | mora stati u jedan zahtjev |
| Formati | `.csv`, `.xlsx` | `.xls`, PDF, slike nisu podržani |
| Listova u radnoj knjizi | čita se prvi neprazni | više listova nije podržano |
| Zaglavlje | mora biti u **prvom** redu | datoteke sa logom ili podnaslovom iznad zaglavlja neće proći |
| Trajanje uvoza | do 300 s | traži Vercel Pro; na Hobby planu je 60 s |
| Kandidata za AI | 5 po stavci, 25 poziva po uvozu | trošak i vrijeme |

## Funkcionalna ograničenja

**Datoteka se šalje dva puta.** Jednom za pregled, jednom za uvoz. Namjerno —
izvorne datoteke se ne čuvaju nigdje. Cijena je dupli upload.

**Uvoz je sinhron.** Nema reda poslova. Korisnik mora ostaviti stranicu otvorenu.
Za 20.000 redova to je desetak sekundi. Asinhroni uvoz je odgođen jer bi tražio
Redis ili plaćeni servis za redove, a MVP mora stati u 300 €.

**Jedna organizacija po korisniku.** Sučelje pretpostavlja da korisnik pripada
jednoj organizaciji. Baza podržava više, ali ekrani prikazuju najstariju.

**Korisnici se dodaju ručno.** Nema e-mail poziva. Osoba mora prvo sama otvoriti
račun, pa je vlasnik dodaje po e-mail adresi. Slanje pozivnica traži e-mail
servis, što je odgođeno.

**Osnovna valuta se ne mijenja.** Nakon kreiranja organizacije je fiksna —
promjena bi učinila svu istorijsku cijenu neuporedivom.

**Kursevi se unose ručno.** Nema automatskog dohvata sa Centralne banke.
EUR→BAM je zakonski fiksiran (1,95583) i unaprijed popunjen.

**Bez naplate.** Paketi i ograničenja postoje i primjenjuju se, ali plaćanje
nije integrisano. Paket se mijenja ručno — vidi [BILLING.md](BILLING.md).

**Bez e-maila.** Nema obavijesti o poskupljenju, nema slanja narudžbenica
dobavljaču. Narudžbenica se preuzima kao CSV ili ispisuje.

**PDF preko preglednika.** Nema biblioteke za PDF; stranica za ispis je
oblikovana za "Sačuvaj kao PDF" iz preglednika. Radi svuda, bez dodatnih
zavisnosti i problema sa fontovima za dijakritike.

**Poklapanje nije savršeno.** Namjerno je konzervativno — radije šalje stavku na
pregled nego da pogrešno spoji dva artikla. Za nove kataloge očekujte da ćete
ručno riješiti 10–30 % stavki pri prvom uvozu. Nakon toga sačuvana pravila
preuzimaju posao.

**Osnovna jedinica se ponekad mora ispraviti.** Aplikacija zaključuje da je
cijev od 4 m mjerena u metrima kada naziv sadrži "4M" i pakovanje je 4. Kad je
naziv dvosmislen (npr. "12mm x 12m", pakovanje 12), **odbija nagađati** i ostaje
na jedinici dobavljača. Tada osnovnu jedinicu postavite ručno u Proizvodima —
aplikacija odmah ponovo obračuna sve ponude i to vam javi.

## Svjesno odgođeno

Ove funkcije **nisu** u MVP-u i to je namjerno.

### Odgođeno zbog složenosti
- Asinhrona obrada (redovi poslova, praćenje napretka uživo)
- Više listova u jednoj radnoj knjizi
- Zaglavlje koje nije u prvom redu
- Spajanje i razdvajanje glavnih proizvoda
- Verzionisanje kataloga
- Uvoz vlastitog kataloga (trenutno nastaje iz prvog uvoza ili se unosi ručno)

### Odgođeno zbog cijene
- Slanje e-maila (Resend, Postmark — mjesečni trošak)
- Vanjska analitika (PostHog, Plausible)
- Praćenje grešaka (Sentry)
- Automatski dohvat kurseva (plaćeni API)

### Odgođeno jer nije dokazano da treba
- Mobilna aplikacija
- Prilagođena polja po organizaciji
- Više skladišta
- Uvoz iz e-maila
- Webhookovi i javni API
- Chat sučelje nad podacima

### Van opsega prve verzije (iz specifikacije)
- PDF, skenirani dokumenti, fotografije, OCR
- Integracije sa knjigovodstvom
- Automatsko čitanje e-mail sandučeta
- SMS, WhatsApp, Viber, push obavijesti
- Automatsko slanje narudžbenica dobavljačima

## Poznati rubni slučajevi

**Zarez kao razdjelnik hiljada.** `parseDecimal('1,234')` daje `1.234`, ne
`1234`. U regiji je zarez decimalni razdjelnik daleko češće. Dokumentovano u
kodu; ako se u praksi pokaže suprotno, mijenja se na jednom mjestu.

**Ista šifra kod dva dobavljača.** Radi ispravno — identitet je
(dobavljač + šifra), ne šifra sama.

**Isti proizvod dva puta u katalogu.** Aplikacija to ne otkriva automatski.
Interna šifra i EAN su jedinstveni, ali dva zapisa istog artikla bez oba
identifikatora mogu postojati.

**Dobavljač koji mijenja šifre.** Sačuvano pravilo prestaje važiti i stavka se
vraća na pregled. To je ispravno ponašanje, ali znači ponovni ručni rad.

**Vrlo kratki nazivi.** "Ventil 1/2" daje malo tokena i sličnost je nepouzdana.
Takve stavke skoro uvijek završe na ručnom pregledu.

## Prvih pet stvari za sljedeću verziju

Redoslijed nije proizvoljan — ovo je redoslijed po stvarnoj boli korisnika:

1. **Asinhroni uvoz sa prikazom napretka** — čim neko donese datoteku od
   30.000 redova
2. **E-mail obavijest o poskupljenju** — jedini razlog da se korisnik vrati
   sam od sebe
3. **Uvoz vlastitog kataloga** — firme koje već imaju šifarnik ne žele ga
   graditi iz cjenovnika
4. **Naplata** — bez nje nema validacije spremnosti na plaćanje
5. **Spajanje duplikata glavnih proizvoda** — nastaje neizbježno nakon nekoliko
   mjeseci upotrebe
