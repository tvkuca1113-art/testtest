# CjenikSync — uputstvo za korištenje

Za vlasnike i zaposlene u firmama. Nije potrebno nikakvo tehničko znanje.

---

## Šta CjenikSync radi

Vi dobijate cjenovnike od više dobavljača. Svaki je drugačiji: drugi nazivi
kolona, drugi nazivi artikala, negdje cijena sa PDV-om a negdje bez, negdje po
komadu a negdje po metru, različiti rabati i pakovanja.

CjenikSync sve to svede na **jednu uporedivu cijenu po osnovnoj jedinici** i
kaže vam:

- ko je za svaki artikal **stvarno** najjeftiniji,
- šta je **poskupjelo** od prošlog puta,
- gdje vam je **marža ugrožena**,
- i složi vam **narudžbenicu** po dobavljaču.

---

## Prvi put — 20 minuta

### 1. Otvorite račun

Kliknite **Registracija**, unesite e-mail i lozinku (najmanje 8 znakova).

### 2. Kreirajte organizaciju

Upišite naziv firme. Osnovnu valutu ostavite na **BAM** ako poslujete u BiH.

> Osnovna valuta se kasnije **ne može mijenjati**, jer bi sve prethodne cijene
> postale neuporedive.

### 3. Dodajte dobavljače

**Dobavljači → Dodaj dobavljača.**

Pored naziva, ovdje se podešava **kako čitati njegov cjenovnik**. Ovo je
najvažniji korak — pogrešna postavka ovdje daje pogrešne cijene svuda.

| Polje | Kada ga mijenjati |
|---|---|
| **Zadana valuta** | ako dobavljač šalje cijene u EUR |
| **Cijene sadrže PDV** | uključite **samo** ako su cijene u cjenovniku bruto (npr. MPC) |
| **Ugovoreni rabat** | ako imate rabat koji **ne piše** u samoj datoteci |
| **Transport (%)** | ako dodavati npr. 3 % na svaku cijenu za dostavu |
| **Transport (fiksno)** | ako je dostava fiksni iznos po stavci |
| **Zadana jedinica mjere** | ako datoteka nema kolonu sa jedinicom |

> Ako rabat **piše u datoteci**, ostavite ovo polje na 0 — vrijednost iz
> datoteke ima prednost.

### 4. Uvezite prvi cjenovnik

**Uvoz cjenovnika.**

1. Izaberite dobavljača
2. Izaberite datoteku (`.csv` ili `.xlsx`, do 8 MB)
3. **Dalje**

Vidjet ćete prvih deset redova i **automatski popunjeno mapiranje kolona**.
CjenikSync prepoznaje uobičajene nazive: *Šifra*, *Naziv artikla*, *JM*,
*Pakovanje*, *Nabavna cijena*, *PDV*, *Rabat*, *MPC*, *Zaliha* i mnoge druge,
na bosanskom, hrvatskom, srpskom i engleskom.

**Provjerite dva reda:**
- **Naziv proizvoda** — obavezan
- **Cijena** — neto (bez PDV-a) ili bruto (sa PDV-om), barem jedna

Za **prvi uvoz** ostavite uključeno **"Kreiraj nove proizvode"** — tako
CjenikSync napravi vaš katalog.

Kliknite **Pokreni uvoz**.

### 5. Uvezite ostale dobavljače

Isto, ali sada **isključite** "Kreiraj nove proizvode". Artikli će se povezati
sa već postojećim proizvodima.

### 6. Riješite poklapanja

**Poklapanja.**

Ovdje su artikli koje CjenikSync **nije mogao sigurno** prepoznati. Za svaki
vidite:

- kako ga je dobavljač nazvao,
- koji proizvod se predlaže,
- **koliko je siguran** (postotak),
- **zašto** (npr. "Sličnost naziva 78 %", "Isti brend"),
- i **šta se ne slaže** (npr. "Različit promjer: fi20 ≠ fi25").

Imate tri mogućnosti:

- **Potvrdi** — prijedlog je tačan
- **Odaberi drugi proizvod** — prijedlog nije tačan, ali proizvod postoji
- **Kreiraj novi proizvod** — ovaj artikal još nemate u katalogu

> **Ostavite uključeno "Zapamti ovu odluku za buduće uvoze".** To je najvažnija
> opcija u cijeloj aplikaciji — sljedeći put se isti artikal poveže sam.

Prvi put ćete ručno riješiti dosta stavki. Svaki sljedeći uvoz traži sve manje
rada.

### 7. Pogledajte poređenje

**Poređenje.** Ovo je ekran zbog kojeg sve ovo postoji.

Po svakom proizvodu vidite:

| Kolona | Značenje |
|---|---|
| **Prodajna cijena** | vaša cijena prema kupcu |
| **Najjeftiniji** | dobavljač sa najnižom **stvarnom** cijenom |
| **Efektivna nabavna** | cijena po osnovnoj jedinici, bez PDV-a, u vašoj valuti, nakon rabata i transporta |
| **Razlika** | koliko je najskuplji dobavljač skuplji od najjeftinijeg |
| **Marža** | vaša trenutna marža sa najjeftinijim dobavljačem |
| **Preporučena min. prodajna** | najniža prodajna cijena koja još drži vašu ciljanu maržu |
| **Ponude** | kliknite da vidite sve dobavljače i **obračun** |

**Kliknite "Prikaži obračun"** kod bilo koje ponude. Vidjet ćete svaki korak:
polazna cijena → skidanje PDV-a → rabat → transport → preračun valute →
podjela na pakovanje → konačna cijena.

Ovdje nema magije. Ako se s brojem ne slažete, obračun pokazuje tačno gdje je
razlika.

---

## Svakodnevni rad

### Stigao je novi cjenovnik

1. **Uvoz cjenovnika**, izaberite dobavljača i novu datoteku
2. Mapiranje je **već zapamćeno** — samo potvrdite
3. **Pokreni uvoz**
4. Ako ima novih artikala, riješite ih u **Poklapanja**
5. Pogledajte **Promjene cijena** — šta je poskupjelo

### Provjera šta je poskupjelo

**Promjene cijena.** Filtrirajte na **Poskupljenja**.

Crveno označene promjene su **neuobičajeno velike** (preko 40 %, podesivo u
Postavkama). To je najčešće greška u cjenovniku ili promjena pakovanja —
provjerite prije nego naručite.

### Provjera marži

**Marže.** Popis proizvoda gdje ste ispod ciljane marže, sa preporučenom
najnižom prodajnom cijenom.

Ciljanu maržu po proizvodu mijenjate u **Proizvodi**.

### Narudžba

1. **Narudžbenice → Nova narudžbenica**
2. Unesite količine za proizvode koje trebate
3. Dobavljač se bira **automatski — najjeftiniji**
4. Ako želite drugog, izaberite ga u koloni "Dobavljač"; stavka će biti
   označena kao "Nije najjeftiniji"
5. Sažetak pokazuje ukupno po dobavljaču
6. **Kreiraj narudžbenicu** — nastaje **jedan nacrt po dobavljaču**
7. **Izvezi CSV** ili **Verzija za ispis** (pa Ctrl+P → Sačuvaj kao PDF)
8. Pošaljite dobavljaču svojim uobičajenim putem

> CjenikSync **ne šalje** narudžbenice e-mailom. Vi zadržavate kontrolu nad tim
> šta i kada šaljete.

Kada pošaljete, označite narudžbenicu kao **Poslana**, a kad dobavljač potvrdi,
kao **Potvrđena**.

---

## Ako nešto ne izgleda dobro

### "Cijena je deset puta veća/manja nego što treba"

Skoro uvijek **jedinica mjere** ili **pakovanje**.

Primjer: cijev od 4 metra koja se prodaje po komadu. Ako je osnovna jedinica
"kom", cijena je za cijelu cijev. Ako je "m", cijena je po metru.

1. **Proizvodi**, pronađite artikal
2. Provjerite **Osnovna jedinica**
3. Ispravite i sačuvajte

Aplikacija odmah **ponovo obračuna sve ponude** za taj proizvod i to vam javi.

### "Ovaj artikal je pogrešno povezan"

**Poklapanja** pokazuje samo nepotvrđene stavke. Za već povezan artikal:

1. **Poređenje**, pronađite proizvod, otvorite **Ponude**
2. Pogledajte koji artikal dobavljača je pogrešno povezan
3. Javite administratoru da ga vrati na pregled

> U sljedećoj verziji bit će moguće razvezati poklapanje direktno iz Poređenja.

### "Neki redovi nisu uvezeni"

Normalno je i namjerno. Red bez cijene, sa cijenom "na upit" ili sa nepoznatom
valutom **neće** biti uvezen sa izmišljenom vrijednošću.

**Uvoz cjenovnika → Istorija uvoza → Preuzmi CSV** kod tog uvoza. Dobit ćete
tačno one redove koji nisu prošli, sa razlogom za svaki.

### "Dobavljač je izbacio artikal iz cjenovnika"

Stara cijena ostaje vidljiva dok ne uvezete novi cjenovnik. Nakon uvoza,
proizvodi bez ijedne ponude prikazani su na **Pregledu** kao
"Proizvodi bez dobavljača".

---

## Postavke koje vrijedi podesiti

**Postavke → Upozorenja**

| Postavka | Zadano | Kada mijenjati |
|---|---|---|
| Prag poskupljenja | 5 % | povisite ako imate previše upozorenja |
| Prag neuobičajene promjene | 40 % | ovo hvata greške u cjenovniku |
| Cjenovnik zastario nakon | 45 dana | prilagodite ritmu vaših dobavljača |

**Postavke → Poklapanje proizvoda**

| Postavka | Zadano | Efekat |
|---|---|---|
| Prag automatskog povezivanja | 0,92 | veći = manje automatskog, više ručnog pregleda |
| Prag za red pregleda | 0,55 | manji = više prijedloga u redu za pregled |

Ako primijetite pogrešna automatska poklapanja — **povisite** prvi prag.

---

## Vaši podaci

- Vidite ih **samo vi** i korisnici koje sami dodate
- Učitane datoteke se **ne čuvaju** — obradi se sadržaj, datoteka se briše
- Cjenovnici se **ne koriste** za treniranje AI modela
- AI pomoć je **isključena** dok je sami ne uključite; i tada se šalju samo
  nazivi artikala, nikada cijene
- Sve možete obrisati: pojedinačni uvoz u **Uvoz cjenovnika**, cijelu
  organizaciju u **Postavke → Opasna zona**

Detaljno: link **Obavijest o privatnosti** na dnu svake stranice.

> **Vaša odgovornost:** učitavajte samo cjenovnike koje smijete koristiti.
> Neki ugovori sa dobavljačima zabranjuju dijeljenje uslova sa trećim stranama.
