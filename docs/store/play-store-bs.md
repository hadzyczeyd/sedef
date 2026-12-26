# Google Play – stranica aplikacije (bosanski)

## Naziv aplikacije (najviše 30 znakova)

SEDEF – riječi Kurana

## Kratki opis (najviše 80 znakova)

Nauči 1.050 najčešćih arapskih riječi iz Kurana – sa značenjem i zvukom.

## Puni opis (najviše 4000 znakova)

SEDEF je aplikacija za učenje arapskih riječi iz Kurana. Učiš 1.050 najčešćih riječi i njihovo značenje na bosanskom, uz primjere iz ajeta. Te riječi zajedno čine skoro dvije trećine cijelog teksta Kurana.

📖 SVAKA RIJEČ U AJETU
• Nova riječ: arapski oblik, zvuk i koliko puta se pojavljuje u Kuranu
• Riječ u ajetima: dodirni označenu riječ i vidi šta znači baš u tom ajetu
• Vježbe: pronađi riječ u novom ajetu, izaberi značenje, dopuni ajet, pronađi parove

🔊 SLUŠANJE
Dodirni riječ i čuj je, ili pusti cijeli dio ajeta, riječ po riječ. Snimke skidaš sve odmah ili etapu po etapu – poslije toga rade i bez interneta.

🔁 PONAVLJANJE DA OSTANE U PAMĆENJU
Riječi se vraćaju u pravo vrijeme – prvo češće, zatim sve rjeđe. Teže riječi možeš vježbati posebno. Poslije duže pauze uvijek možeš krenuti ispočetka: biseri, bisage, obuća i spremljeni ajeti ostaju.

🗺️ PUT KROZ BOSNU I HERCEGOVINU
Put ima 21 etapu i 6 regija: od Gradačca, preko Krajine, Travnika, Mostara i Višegrada, sve do Baščaršije. Svaka naučena riječ je jedan korak, a na mapi putovanja vidiš dokle je put stigao. Nakon svakih 10 riječi čeka predah na stvarnom mjestu: Halal sofra, pa ponavljanje riječi. Na kraju svake etape ponavljaš riječi cijele etape.

📌 UČENJE NAPAMET
Spremi dijelove ajeta i uči ih napamet na predahu: prvo slušaj i čitaj, zatim se sakriva sve više riječi. Spremljene ajete možeš podijeliti i kao PDF.

🦪 BISERI, SEHARA I OBUĆA
Svaka lekcija donosi 1–3 bisera. U „Mojoj sehari“ se skupljaju darovi za svaku etapu i trofeji regija: mestve, nanule, kundure, opanci i jemenije. Bez kazni i bez pritiska.

👨‍👩‍👧 ZA CIJELU PORODICU
Više profila na jednom telefonu, svako sa svojim napretkom. Veličina teksta se može povećati, a tu je i noćni režim.

🔒 PRIVATNO
• Internet treba samo za skidanje snimaka riječi
• Bez reklama, bez praćenja, bez korisničkog naloga
• Tvoj napredak ostaje na tvom telefonu

💚 BESPLATNO
Sav sadržaj je besplatan, bez pretplate. Ko želi, može dobrovoljno podržati projekat preko Google Playa (Postavke → „Pokaži zahvalnost“). Time se ništa ne otključava; to nije zekat ni sadaka.

📚 IZVORI
• Arapski tekst: Tanzil Project (tanzil.net), uthmani pismo
• Oblici i redoslijed riječi: Quranic Arabic Corpus (corpus.quran.com)
• Prijevod značenja: Rowwad Translation Center, QuranEnc.com
• Snimci riječi: Quran data provided by Quran Foundation (quran.foundation)
Aplikacija ne nudi tumačenje (tefsir). Prikazuje originalni tekst, objavljeni prijevod značenja i značenje naučene riječi u njenom ajetu.

Ideja, sadržaj i razvoj: Zejd Hadzic

## Ostali podaci za Play Console

| Polje | Šta upisati |
|---|---|
| Osnovni jezik | bosanski, ako ga Play Console nudi; inače hrvatski s istim tekstom |
| Ime developera (javno) | Zejd Hadzic |
| Vlasnica naloga i platnog profila | Emira Hadzic, Roesslergasse 11/18, 1230 Wien (Google ovu adresu javno prikazuje kod aplikacija s kupovinama) |
| Package | `app.sedef.ba` |
| Kategorija | Obrazovanje (Education) |
| Kontakt e-mail | wientuzla@gmail.com |
| Politika privatnosti | https://hadzyczeyd.github.io/sedef-privatnost/ |
| Cijena | besplatno |
| Kupovine u aplikaciji | da – samo dobrovoljna podrška |
| Reklame | ne |
| Ciljna grupa | 13 godina i više (ispod 13 vrijede stroža pravila za porodice) |

### Proizvodi za podršku projektu

Pet jednokratnih, potrošnih proizvoda (consumable) s tačno ovim ID-jevima, jer ih aplikacija tako traži.
Google Play ne dozvoljava slobodan unos iznosa, zato „Drugi iznos“ pokazuje još dva.

| ID proizvoda | Naziv | Cijena |
|---|---|---|
| `napojnica_1` | Simbolični palac gore | 1 € |
| `napojnica_10` | Kafa za duge noći programiranja | 10 € |
| `napojnica_25` | Da aplikacija ostane u Storeu | 25 € |
| `napojnica_50` | Veliki digitalni high-five | 50 € |
| `napojnica_100` | Službeni VIP sponzor | 100 € |

Opis za svaki: „Dobrovoljna podrška projektu. Ništa ne otključava; nije zekat ni sadaka.“

Kako se prave (tek kad je AAB učitan bar u interni test):

1. **Monetize with Play → Products → One-time products → Create one-time product**.
2. ID tačno kao u tabeli, naziv i opis; porez i usklađenost po ponudi konzole.
3. Purchase option: **Buy** (kupovina, ne Rent), dostupno u svim zemljama, cijena iz tabele. Prva opcija se sama označi kao „backwards compatible“, tako treba i ostati.
4. **Activate**. Dok je opcija „Draft“, aplikacija proizvod ne vidi i piše „Google Play trenutno ne nudi iznose“.
5. Platni profil (Payments profile) mora biti potpun, inače se iznosi ne mogu prodavati.

### Sigurnost podataka (Data safety)

| Pitanje | Odgovor |
|---|---|
| Prikuplja li ili dijeli aplikacija podatke korisnika? | **Ne.** Nama se ništa ne šalje, a IP adresa se ne koristi ni za lokaciju ni za praćenje. |
| Šta provjeriti | Server Quran Foundation pri skidanju vidi IP adresu. Google traži prijavu ako se iz IP adrese određuje lokacija; to ova aplikacija ne radi. Ako konzola ipak prijavi neslaganje, reci i dopunićemo obrazac. |
| Je li prenos šifrovan? | **Da** (HTTPS), ako obrazac to pita |
| Brisanje podataka | u aplikaciji: profil i snimci; ili deinstalacijom |
| Nalog u aplikaciji | nema naloga |

### Ostale izjave (App content)

| Izjava | Odgovor |
|---|---|
| Reklame (Ads) | Ne |
| Pristup aplikaciji (App access) | sve je dostupno bez prijave i ograničenja |
| Ciljna grupa | 13–15, 16–17, 18+ ; ne privlači posebno djecu |
| Advertising ID | Ne koristi |
| Vijesti, zdravlje, finansije, državna aplikacija | Ne |
| Tagovi | Education, Books & Reference (ako se nude) |

### Starosna ocjena (IARC)

Bez nasilja, seksualnog sadržaja, psovki i kockanja; nema komunikacije među korisnicima ni lokacije; digitalne kupovine: da, samo dobrovoljna podrška. Vjerski obrazovni sadržaj.

### Slike za stranicu aplikacije

Folder `docs/store/grafike/`:

| Polje u konzoli | Fajl |
|---|---|
| App icon (512 × 512) | `ikonica-512.png` |
| Feature graphic (1024 × 500) | `feature-1024x500.png` |
| Phone screenshots (najviše 8, ovim redom) | `play-1.png` … `play-8.png` (dizajnirane, 1080 × 1920) |
| Zamjena, čisti screenshotovi | `screen-1-put.png` … `screen-8-napamet.png` (1080 × 1920) |

Ponovo: web preview na portu 8083, pa iz `docs/store/grafike/src`: `node make-state.mjs > state.json`,
`node shoot.mjs screens state.json`, `node shoot.mjs graphics`. Mapa i sehara se slikaju s profilom dalje na putu (`node make-state.mjs camp-12-3`).

### Izdanje 1.0.4

**Release name:** 1.0.4 (5) – Nove sličice obuće

**Release notes:**

> • Svaka obuća koju osvojiš učeći riječi sada izgleda onako kako se zove: mestve, nanule, kundure, opanci, čizme i jemenije
> • Sitna poboljšanja

### Izdanje 1.0.3 (prvo)

**Release name:** 1.0.3 (4) – Prvo izdanje

**Release notes** (umetnuti između oznaka jezika koje konzola sama ponudi):

> Prvo izdanje aplikacije SEDEF – za učenje arapskih riječi iz Kurana.
> • 1.050 najčešćih riječi, zajedno skoro dvije trećine teksta Kurana
> • Značenje svake riječi na bosanskom, uz primjere iz ajeta
> • Izgovor svake riječi
> • Kratke vježbe i ponavljanje, da riječi ostanu u pamćenju
