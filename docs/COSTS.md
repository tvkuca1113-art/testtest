# Procjena mjesečnih troškova

Sve u eurima, sa stanjem cijena u vrijeme pisanja. Provjerite aktuelne cijene
prije nego se oslonite na ove brojeve.

## Pretpostavke

Jedna "aktivna organizacija" mjesečno:
- 5 dobavljača, 3.000 proizvoda
- 8 uvoza po ~2.000 redova
- ~500 pregleda ekrana poređenja
- AI pomoć isključena (zadano)

## 10 korisnika (~5 organizacija)

| Stavka | Plan | Trošak |
|---|---|---|
| Vercel | Hobby | **0 €** |
| Supabase | Free | **0 €** |
| Anthropic | bez upotrebe | **0 €** |
| Domena | `.ba` ili `.com` | ~1 €/mj (12 €/god) |
| **Ukupno** | | **~1 €/mj** |

Radi bez problema. Jedina zamka: **Supabase Free pauzira projekat nakon 7 dana
bez ijednog zahtjeva.** Rješenje je jednostavno — postavite besplatan
uptime monitor (npr. UptimeRobot) da svakih 6 sati otvori početnu stranicu.

Ograničenja Free nivoa: 500 MB baze, 5 GB prenosa, 50.000 mjesečnih aktivnih
korisnika. Za 10 korisnika to je daleko iznad potrebe.

## 100 korisnika (~40 organizacija)

| Stavka | Plan | Trošak |
|---|---|---|
| Vercel | Pro | **20 €** |
| Supabase | Pro | **25 €** |
| Anthropic | ~20 % organizacija koristi AI | **3–8 €** |
| Domena | | 1 € |
| **Ukupno** | | **~50–55 €/mj** |

Zašto se prelazi na plaćene planove:
- **Vercel Pro** je potreban za `maxDuration` iznad 60 s, što veliki uvozi traže
- **Supabase Pro** donosi 8 GB baze, dnevne backupe, Point-in-Time Recovery i
  bez pauziranja

Procjena AI troška: uvoz od 2.000 redova pošalje najviše 25 upita po ~800
tokena. Sa Haiku modelom to je ispod 0,01 € po uvozu.

**Trošak po korisniku: ~0,55 €.** Sa Starter paketom od 19 € marža je zdrava.

## 1.000 korisnika (~400 organizacija)

| Stavka | Plan | Trošak |
|---|---|---|
| Vercel | Pro + prekoračenja | **50–90 €** |
| Supabase | Pro + dodatna baza i prenos | **60–120 €** |
| Anthropic | ~30 % koristi AI | **30–60 €** |
| E-mail (do tada neophodan) | Resend | **20 €** |
| Praćenje grešaka | Sentry Team | **26 €** |
| Domena | | 1 € |
| **Ukupno** | | **~190–320 €/mj** |

**Trošak po korisniku: ~0,20–0,32 €.** Ekonomija se popravlja sa obimom.

Na ovom nivou treba:
- indeksirati sporije upite (`price_history`, `supplier_offers`)
- arhivirati istoriju cijena stariju od 24 mjeseca
- pomjeriti uvoz u pozadinski posao
- razmisliti o Supabase read replici za izvještaje

## Uklapanje u budžet od 300 €

| Trošak | Iznos |
|---|---|
| Domena, prva godina | 12 € |
| Anthropic kredit za testiranje | 20 € |
| Vercel Pro, 3 mjeseca (ako zatreba) | 60 € |
| Supabase Pro, 3 mjeseca (ako zatreba) | 75 € |
| Rezerva | 133 € |
| **Ukupno** | **300 €** |

**Prva 3–6 mjeseci validacije mogu proći na 0 € infrastrukture.** Prelazak na
plaćene planove ima smisla tek kada postoji korisnik koji plaća.

## Kako držati trošak niskim

1. Ostanite na besplatnim nivoima dok stvarno ne zasmetaju
2. Držite AI isključen po zadanom (već jeste)
3. Postavite besplatan uptime monitor da Supabase ne pauzira
4. Ne dodajte Sentry, PostHog i slično dok ne bude prvog korisnika koji plaća
5. Ograničenja paketa su vaša zaštita od troška — free paket sa 2 uvoza
   mjesečno ne može napraviti veliki račun

## Šta bi trošak moglo naglo podići

- **Neko uvozi datoteku od 100.000 redova svaki dan** — ograničenja paketa to
  sprječavaju
- **AI uključen za sve organizacije** — zato je isključen po zadanom i
  ograničen na 25 poziva po uvozu
- **Curenje `service_role` ključa** — neko bi mogao pisati u bazu bez
  ograničenja. Zato ga aplikacija u radu i ne koristi.
