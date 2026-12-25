# Google Play – stranica aplikacije (bosanski)

## Naziv aplikacije (najviše 30 znakova)

MERDŽAN – riječi Kurana

## Kratki opis (najviše 80 znakova)

1.050 najčešćih riječi Kurana na bosanskom – u pravim ajetima, bez interneta.

## Puni opis (najviše 4000 znakova)

Razumij ono što učiš. Uz MERDŽAN učiš 1.050 najčešćih riječi Kurana na bosanskom jeziku – svaku u pravim ajetima. Zajedno čine skoro dvije trećine cijelog teksta Kurana.

🗺️ PUT KROZ BOSNU I HERCEGOVINU
Put ima 21 etapu i 6 regija: od Gradačca, preko Krajine, Travnika, Mostara i Višegrada, sve do Baščaršije. Svaka naučena riječ je jedan korak, a na mapi putovanja vidiš dokle je put stigao. Nakon svakih 10 riječi čeka odmorište s pravim imenom: počasti se u Halal kiosku pa ponovi riječi. Na kraju svake etape ponavljaš riječi cijele etape.

📖 SVAKA RIJEČ U AJETU
• Nova riječ: arapski oblik, izgovor i koliko puta se pojavljuje u Kuranu
• Riječ u ajetima: dodirni označenu riječ i vidi šta znači baš u tom ajetu
• Vježbe: pronađi riječ u novom ajetu, izaberi značenje, dopuni ajet, pronađi parove

🔊 SLUŠANJE
Svaku riječ i svaki dio ajeta možeš poslušati – riječ po riječ, jasnim i sporim učenjem.

🔁 PONAVLJANJE DA OSTANE U PAMĆENJU
Riječi se vraćaju u pravo vrijeme – prvo češće, zatim sve rjeđe. Teže riječi možeš vježbati posebno. Poslije duže pauze uvijek možeš krenuti ispočetka: biseri, bisage, obuća i spremljeni ajeti ostaju.

📌 UČENJE NAPAMET
Spremi dijelove ajeta i uči ih napamet na odmorištima: prvo slušaj i čitaj, zatim se sakriva sve više riječi. Spremljene ajete možeš podijeliti i kao PDF.

🦪 BISERI, SEHARA I OBUĆA
Svaka lekcija donosi 1–3 bisera. U „Mojoj sehari“ se skupljaju darovi s cilja svake etape i trofeji regija: mestve, nanule, kundure, opanci i jemenije. Bez kazni i bez pritiska.

👨‍👩‍👧 ZA CIJELU PORODICU
Više profila na jednom telefonu, svako sa svojim napretkom. Veličina teksta se može povećati, a tu je i noćni režim.

🔒 BEZ INTERNETA I PRIVATNO
• Aplikacija nema pristup internetu
• Bez reklama, bez praćenja, bez korisničkog naloga
• Svi podaci ostaju na tvom telefonu

💚 BESPLATNO
Sav sadržaj je besplatan, bez pretplate. Ko želi, može dobrovoljno podržati projekat preko Google Playa (Postavke → „Pokaži zahvalnost“). Time se ništa ne otključava; to nije zekat ni sadaka.

📚 IZVORI
• Arapski tekst: Tanzil Project (tanzil.net), uthmani pismo
• Oblici i redoslijed riječi: Quranic Arabic Corpus (corpus.quran.com)
• Prijevod značenja: Rowwad Translation Center, QuranEnc.com
• Snimci: Quranic Word-By-Word Audio Data (Apache 2.0)
Aplikacija ne nudi tumačenje (tefsir). Prikazuje originalni tekst, objavljeni prijevod značenja i značenje naučene riječi u njenom ajetu.

Ideja, sadržaj i razvoj: Zejd Hadzic

## Ostali podaci za Play Console

| Polje | Šta upisati |
|---|---|
| Osnovni jezik | bosanski, ako ga Play Console nudi; inače hrvatski s istim tekstom |
| Ime developera (javno) | Zejd Hadzic |
| Vlasnica naloga i platnog profila | Emira Hadzic, Roesslergasse 11/18, 1230 Wien (Google ovu adresu javno prikazuje kod aplikacija s kupovinama) |
| Package | `app.kuranrijecporijec.ba` |
| Kategorija | Obrazovanje (Education) |
| Kontakt e-mail | wientuzla@gmail.com |
| Politika privatnosti | javni link na `politika-privatnosti.html` (još nije objavljena) |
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

### Sigurnost podataka (Data safety)

- Prikuplja li aplikacija podatke? **Ne**, sama ništa ne šalje. Podršku obrađuje Google Play; pri popunjavanju provjeriti u Googleovoj pomoći da li se „historija kupovine“ ipak navodi.
- Dijeli li podatke s trećim stranama? **Ne**
- Brisanje podataka: u aplikaciji (izbriši profil) ili deinstalacijom

### Starosna ocjena (IARC)

Bez nasilja, seksualnog sadržaja, psovki i kockanja; nema komunikacije među korisnicima ni lokacije; digitalne kupovine: da, samo dobrovoljna podrška. Vjerski obrazovni sadržaj.

### Grafike

Skripta je `docs/store/grafike/src/shoot.mjs`:

- ikonica 512 × 512 i naslovna slika 1024 × 500: `node shoot.mjs graphics`
- 6 screenshota 1080 × 1920: `node make-state.mjs > state.json`, zatim `node shoot.mjs screens state.json` (uz pokrenut web preview na portu 8083)

Screenshote napraviti tek iz završne verzije.
