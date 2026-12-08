# Mega prompt: bosanska verzija – „Riječ po riječ kroz Kuran“

> Otvori novi Claude Code projekat u novom folderu `C:\Projekti\Arabic App Bosanski` i zalijepi sve ispod linije.
> Nova aplikacija je **kopija QuranALP** (`C:\Projekti\Arabic App Deutsch`, stanje commita `00645ce`, verzija 1.0.12),
> samo je sve na bosanskom, a put ne vodi kroz Alpe nego **kroz Bosnu**.

---

## 0. Ko sam i kako radimo

- Pišem na bosanskom i odgovaraj mi na bosanskom. **Aplikacija je u potpunosti na bosanskom**: sučelje, značenja riječi, rečenice i prijevod. Piši ijekavicom, latinicom, prirodnim jezikom za mlade.
- Imaš opću dozvolu za instalacije (Node paketi, alati).
- **Commituj lokalno nakon svakog radnog koraka i nikad ne pushaj.** Commit poruku završi s `Co-Authored-By: Claude …`.
- **Ne pravi APK ni AAB (EAS build) dok ti izričito ne kažem.** Prije svakog builda povećaj `version` i `versionCode` u `app/app.json`, jer se verzija vidi u postavkama.
- Mašina je Windows 11 s PowerShellom 5.1.
  - Python ne radi (samo Store-stub), koristi Node.
  - Piši `npx.cmd` i `npm.cmd`, jer je `.ps1` blokiran.
- **Nikad ne radi masovne zamjene preko PowerShell petlje ili hashtable-a**, jer je to već uništilo tri fajla. Koristi Edit alat ili Node skriptu koja provjeri da svaka zamjena postoji tačno jednom.
- **Workflow alat ne koristi bez mog izričitog zahtjeva.** Za paralelan posao koristi Agent (subagente).
- Expo nalog je `h.zejdd`. Za mene ne pravi naloge.
- Plaćanja, lozinke i Play Console radim ja (ili Emira), ti me samo vodiš korak po korak.
- Testiram na Android telefonu (Huawei) i na web previewu. Kad ne testiramo, ugasi Expo server ili tunel.
- `C:\arabic app` i `C:\Projekti\Arabic App Deutsch` **ne mijenjaj**, iz njih samo čitaš i kopiraš.

## 1. Ime i cilj

- **Ime aplikacije:** „Riječ po riječ kroz Kuran“ (25 znakova, stane u Play limit od 30)
- **Podnaslov:** „Korak po korak kroz Bosnu“
- Android package: **`app.rijecporijec.bs`**. Package se poslije ne može mijenjati, pa me pitaj da ga potvrdim prije `eas init`. Neka je drugačiji od `app.quranalp.de`, da se obje aplikacije mogu instalirati.
- Novi EAS projekat (`npx.cmd eas-cli@latest init`), `version` 1.0.0, `versionCode` 1.
- **Logo (moj, ne mijenjaj crtež):** karta Bosne i Hercegovine u tamnoplavoj boji sa zlatnim rubom, a preko nje niz bisera koji rastu (riječ po riječ) uz zlatne trake.
  - Original bez teksta: `docs/bs/logo/logo-bosna-original.webp` (u QuranALP projektu).
  - **Izabrana varijanta A:** `docs/bs/logo/logo-varijanta-A.png`. U praznom plavom dijelu stoji „KURAN“ bijelo, a ispod „riječ po riječ“ zlatno (Montserrat). Izvor je `docs/bs/logo/varijante.html#a`.
  - Kopiraj oba u `app/assets/images/` (`logo-original.webp`, `logo-tekst.png`).
  - `content/icon.mjs` iz loga napravi ikonicu (s tekstom i bez teksta, za launcher), splash i logo-lockup. Pokaži mi rezultat prije ugradnje.

Aplikacija mora imati **sve što QuranALP ima danas**: isti tok lekcije, isti zvuk, istu brzinu i sigurnost, ista pravila nagrada. Razlike su samo dvije:
1. jezik je bosanski,
2. 21 etapa je put kroz Bosnu (vidi tačku 5).

## 2. Polazište

1. Kopiraj `C:\Projekti\Arabic App Deutsch` u `C:\Projekti\Arabic App Bosanski`. Ne kopiraj `node_modules`, `.expo`, `content/cache`, `.git`, `tmp-*`, `docs/store/grafike/*.png` ni `app/android`/`app/ios`, ako postoje.
2. Kopiraj i `data/sources/`: tu su Tanzil, QAC 0.4, QAC 2.0, njemački paket `de/` i **bosanski prijevod `bs/bosnian_rwwad_v2.0.4-csv.1.csv`**. Folder `data/sources/` ne ide u git.
3. Napravi novi git repo. Prvi commit je čista kopija.
4. Prije ikakve izmjene pročitaj `README.md`, `docs/ARHITEKTURA.md`, `content/build.mjs`, `content/quran.mjs`, `app/src/theme.ts`, `app/src/lib/i18n.ts`, `app/src/lib/progress.tsx` i sve ekrane u `app/src/app/`.
   README i ARHITEKTURA mjestimično opisuju starije stanje (970 riječi, 20 nivoa). Važi kod: **1.050 oblika, 21 etapa × 50 riječi, odmorište iza svakih 10.**
5. Pokreni `npm.cmd install` u `app/` i u `content/`.

## 3. Prijevod ajeta: Rowwad na bosanskom

- Izvor: **Rowwad Translation Center, QuranEnc.com, `bosnian_rwwad` v2.0.4-csv.1** (`data/sources/bs/bosnian_rwwad_v2.0.4-csv.1.csv`). Dostupan je javno, uz uslov da se tekst ne mijenja i da se navede izvor.
- CSV ima kolone `id,sura,aya,translation,footnotes` i zaglavlje „Translation Info“ u navodnicima, preko više redova.
  - Parsiraj ga pravim CSV parserom u Nodeu (navodnici, `""`, novi redovi unutar polja). Ne parsiraj ga po redovima.
  - Provjeri: 6.236 ajeta, sure 1–114, broj ajeta po suri jednak Tanzilu. Ako nije, `STOP:`.
  - Spremi ga kao `data/sources/bs/rowwad-bs-2.0.4.json` (`{ "s:a": tekst }`), kao njemački `rowwad-1.0.16.json`.
- **Tekst se prikazuje tačno kako jeste, bez ikakvih izmjena.** U tekstu ima 140 oznaka fusnota kao `[1]`. One ostaju, kao u njemačkoj verziji, a tekst fusnota se ne prikazuje.
- Tipfeleri ne idu u tekst nego u `content/text-fixes.json` → `rowwad_pending`, s popisom u `docs/greske-u-prijevodu.md`. Tamo čekaju moje odobrenje.
- Izvor se navodi samo jednom, u „Izvori“ u postavkama, nikad uz ajet.
- Ne koristi engleske glose, Saheeh International ni njemački tekst na ekranu.

## 4. Sadržaj: značenja riječi na bosanskom (najveći posao)

Bosanskog QAC paketa nema. Bosanski sadržaj se pravi od postojećeg njemačkog sadržaja i bosanskog Rowwada.
Oblici, rangovi, ajeti, pozicije riječi i arapski tekst ostaju **potpuno isti** kao u QuranALP, pa i zvuk odgovara 1:1.

### 4.1 Ulaz za svaki oblik (1.050)

Za svaki oblik već postoji:
- `form_ar`, `meaning_de`, `pos_de`, `grammar_de`, s ispravkama iz `content/meaning-fixes.json` i `grammar-fixes.json`;
- 2–3 primjera s `surah`, `ayah`, `start_word`, `end_word` (QAC numeracija riječi) i ciljnom riječi, s ispravkama iz `target-fixes.json` i `example-swaps.json`;
- 112 dodatnih riječi u `content/extra/QAC_Formen_EXTRA.json`;
- QAC word-by-word engleska glosa (`data/sources/qac2-word-by-word.txt`). Ona služi samo za orijentaciju i nikad se ne prikazuje.

Prvo napravi jednu Node skriptu (`content/bs/prepare.mjs`). Ona za svaki primjer izvadi:
- arapske riječi s brojevima,
- cijeli bosanski Rowwad ajet,
- njemački `context_de` / `target_de`,
- englesku glosu ciljne riječi.

Sve upiše u `content/bs/candidates.json`.

### 4.2 Šta se pravi (`content/bs/authored-*.json`)

Pravila napiši u `content/bs/AUTHOR_RULES.md`, po uzoru na `content/extra/AUTHOR_RULES.md`. Posao podijeli na Agent subagente po 50–100 oblika.

Za svaki oblik:
- **`meaning_bs`**: kratko značenje **tačno ovog oblika**, oko 40 znakova najviše. Primjeri stila:
  - „on je učinio, on je postavio“
  - „vi znate (množina)“
  - „kazna“
  - „drugovi, stanovnici“
  - Ako ima dva značenja: slična razdvoji sa „, “, a različita sa „; “.
  - Zamjenice spojene s riječi pripadaju obliku: يُدْخِلْهُ = „uvede ga“.
- **Gramatika** samo školskim izrazima: muški rod, ženski rod, jednina, množina, dvojina, zapovijed, trpno. Nikad latinski izrazi (maskulinum, singular, imperativ…).
- **`pos_bs`**: vrsta riječi (imenica, glagol, prijedlog, veznik, čestica, zamjenica, pridjev, prilog).
- **`grammar_bs`**: prijevod `grammar_de`, istim školskim jezikom.

Za svaki primjer:
- **`context_bs`**: bosanski dio Rowwad ajeta koji odgovara arapskom rasponu `start_word..end_word`.
  - Mora biti **znak po znak jedan neprekinut komad** bosanskog Rowwad teksta: ista interpunkcija, navodnici, zagrade i razmaci.
  - Biraš samo gdje počinje i završava, i to na granici riječi. Unutra ništa ne mijenjaš, ne skraćuješ i ne preformulišeš.
  - Ako se dio ne može čisto izdvojiti, uzmi cijeli ajet.
- **`target_bs`**: riječ(i) u `context_bs` koje prevode ciljnu arapsku riječ, cijele riječi, tačno prepisane.
  - Ako je značenje razdvojeno, dijelovi idu redom, spojeni s „ … “.
  - Ako rečenica tu riječ ne prevodi posebno, ostavi prazno. Tada se ispod arapske riječi vidi samo `gloss_bs`.
- **`gloss_bs`**: značenje ciljne riječi **u tom ajetu**, kratko.

### 4.3 Provjere (`content/bs/check.mjs`, staje sa `STOP:`)

- svih 1.050 oblika ima `meaning_bs`, `pos_bs` i `grammar_bs`;
- svaki primjer ima `context_bs`, koji je doslovan podniz bosanskog Rowwad ajeta;
- `target_bs` je prazan ili su to cijele riječi iz `context_bs`, redom;
- nigdje ne ostaje njemački ili engleski tekst;
- nema latinskih gramatičkih izraza.

Na kraju napravi `docs/pregled-znacenja-bs.md` za moj pregled: oblik, značenje i primjeri, po etapama. Sumnjiva mjesta posebno označi.

### 4.4 Pipeline

- `content/build.mjs` dobije izbor jezika `bs`. Čita bosanske autorske fajlove i bosanski Rowwad, a piše `app/src/content/text/bs.json`, iste strukture kao `de.json`:
  - `forms[key] = { meaning, short, pos, grammar }`
  - `ex[id] = [context_bs, target_bs, 0, gloss_bs, …]`
  - `verses[ref] = Rowwad bs`
  - `levels[i] = { name, subtitle }`
- U bosanskoj verziji nema „Arbeitsübersetzung“: svaka rečenica je doslovan izvod. Zato je treći element uvijek 0, a napomena se ne prikazuje.
- Vlastita imena ostaju izbačena (`NAME_SKIP`), a riječ „Allah“ se ne uči posebno, kao u njemačkoj verziji.
- Imena sura su na bosanskom (`content/surah-names.json` → bosanski oblici: El-Fatiha, El-Bekara, Ali Imran …).
- `app/src/content/index.ts` učitava `./text/bs.json`, a `Lang` je `'bs'`.

## 5. Put kroz Bosnu i Hercegovinu (moj koncept, obavezan)

Cijeli put je u mom fajlu **`docs/bs/rijec_po_rijec_ruta_bosna.csv`** (u QuranALP projektu, kopiraj ga u `content/bs/ruta.csv`). Fajl ima 105 redova, jedan za svakih 10 riječi (10, 20, … 1050).

Kolone: `Rijec_Broj`, `Etapa_Broj`, `Regija`, `Tip_Stanice`, `Lokacija`, `Slano_Jelo`, `Pice`, `Slatko_Jelo`, `Etapna_Nagrada`, `Regionalni_Trofej_Obuca`, `Popup_Poruka`.

**Ovo zamjenjuje alpski koncept iz QuranALP.** Nema više Tal/Wiese/Wald… do Gipfela, nema visine u metrima, nema Halal-Kioska sa 15 stvari i nema Wanderschuhe u bojama.
Struktura učenja ostaje ista: 21 etapa × 50 riječi i stanica iza svakih 10 riječi, s ponavljanjem tih riječi.

### 5.1 Regije i etape

| Regija | Etape |
|---|---|
| Sjeveroistočna i Sjeverna Bosna | 1–3 (Tuzla, Gradačac, Majevica, Srebrenik, Tešanj) |
| Bosanska Krajina | 4–7 (Banja Luka, Prijedor, Velika Kladuša, Cazin, Una, Bihać) |
| Centralna i Jugozapadna Bosna | 8–10 (Jajce, Travnik, Vranica, Livno, Blidinje) |
| Hercegovina | 11–14 (Kravica, Stolac, Počitelj, Mostar, Prenj, Konjic) |
| Istočna Bosna – Podrinje | 15–18 (Sutjeska, Foča, Višegrad, Bijambare, Knežina) |
| Sarajevska regija – Veliko finale | 19–21 (Bjelašnica, Igman, Vrelo Bosne, Baščaršija, Gazi Husrev-begova džamija) |

- **Ime etape** neka je lokacija njenog cilja (red s `Tip_Stanice` = „Cilj etape…“), skraćeno ako je predugo. Prije ugradnje mi pokaži listu svih 21 imena na potvrdu.
- Početna kartica i staza pokazuju **regiju** i etapu („Hercegovina · Etapa 13“).
- **Umjesto visine u metrima** prikazuje se napredak na putu, npr. „650 od 1.050 riječi · 62 % puta“. `altitudeOf` i `altitudeAtWords` izbaci.

### 5.2 Stanice (svakih 10 riječi)

Svaki red CSV-a je jedna stanica na stazi, s pravim imenom (`Lokacija`).
- **Odmorište** (riječi 10, 20, 30, 40 u etapi):
  - prvo ponavljanje tih 10 riječi, kao kamp u QuranALP;
  - zatim **okrijepa**: tri ponude te stanice (`Slano_Jelo`, `Pice`, `Slatko_Jelo`). Korisnik ih uzima za bisere, isto kao u Halal-Kiosku, a uzeto ide u ruksak;
  - nema više liste od 15 stvari, svaka stanica ima svoja tri jela.
- **Cilj etape** (riječi 50, 100, …):
  - ponavljanje cijele etape;
  - zatim **etapna nagrada** (`Etapna_Nagrada`), predmet koji ide u **seharu**;
  - zatim iskače **`Popup_Poruka`**, i to doslovno, kako sam je napisao.
- **Cilj etape / Kraj regije** (etape 3, 7, 10, 14, 18):
  - sve kao „Cilj etape“;
  - plus **regionalni trofej obuće** (`Regionalni_Trofej_Obuca`): mestve, nanule, kundure, opanci, carske kundure.
- **VELIKO FINALE** (riječ 1050, Gazi Husrev-begova džamija i Baščaršija):
  - ima i okrijepu, i nagradu (Zlatni pečatnjak), i glavni trofej (sarajevske jemenije), i završnu poruku;
  - ovdje ostaje kiša, ali **kiša bisera** (umjesto kristala) i kao **iznenađenje** (`CrystalRain.tsx` → biseri). Nigdje je ne najavljuj, ni u poruci ni u opisu za Play Store.

### 5.3 Sehara i obuća

- **„Moja sehara“** je novi ekran (umjesto „Mein Rucksack“ i izbora cipela). Tu su sve osvojene etapne nagrade i trofeji obuće, s imenom mjesta gdje su osvojeni. Još neosvojeni predmeti su sivi, s lokotom.
- Ruksak s okrijepama ostaje i prikazuje se u seharu ili pored nje.
- **Obuća na stazi:** na početku nema izbora cipela. Jednostavna obuća je prikazana dok se ne osvoji prvi trofej (mestve, nakon etape 3). Zatim se na stazi prikazuje zadnji osvojeni trofej obuće, a korisnik u sehari može izabrati i raniji.
- `ownedBoots`, `bootsChosen` i `stageBoots` iz QuranALP prilagodi ovome. Stari ekran „Wanderschuhe wählen“ prije prve etape se izbacuje.

### 5.4 Izgled

- `EtappeArt.tsx`: novi minimalistički crtež za svaku od 21 etape, u istom stilu kao QuranALP: tri sloja za parallax, nježne boje, jasna staza.
  - Motiv je cilj etape: Kula Gradaščevića, Ferhadija, Štrbački buk, vodopad Plive, Stari most, Ćuprija na Drini, Sebilj …
  - Boja prati regiju: zeleni brežuljci na sjeveru, smaragdna Una u Krajini, šume i jezera u centralnoj Bosni, kamen i smokve u Hercegovini, Drina i prašuma u Podrinju, Baščaršija u Sarajevu.
  - Bez zastava i bez političkih simbola. Džamije su crtane s poštovanjem, jednostavno.
- **Čvorovi riječi na stazi su biseri,** kao u logu: blijedi dok nisu dostignuti, sjajni kad jesu. Stanice imaju svoj znak:
  - odmorište: šoljica ili sofra;
  - cilj etape: kupola ili kula;
  - kraj regije: zlatni znak;
  - finale: Gazi Husrev-begova džamija.
- Tabla na početku etape: „Etapa n“ i regija. „START“ je samo na prvoj, a na kraju puta tabla „Baščaršija“ s trakom „CILJ“ / „CILJ DOSTIGNUT“. Na samom kraju nema dugmeta START.
- **Tekstovi iz CSV-a su moji:** `Popup_Poruka`, imena jela, nagrada i lokacija koristi tačno kako su napisani. Ako nađeš tipfeler, ne ispravljaj ga sam, nego mi ga javi u listi. Pravilo o rodu iz tačke 7 važi samo za tekst koji ti pišeš.

## 6. Nagrade i tekstovi (isti sistem, bosanski nazivi)

- **Umjesto kristala (Bergkristalle) su biseri.** Fähnchen i kristali postaju jedno: za svaku lekciju dobiješ 1–3 **bisera**, i to je ujedno i valuta.
  - Biseri se troše na okrijepe na odmorištima (tačka 5.2).
  - Ikona je bijeli sedefasti biser, isti kao u logu, i stoji svuda gdje je bio kristal: gornja traka, kraj lekcije, kiosk, profil.
  - Riječ „kristal“ se nigdje ne pojavljuje.
- Na stanici prije kraja regije stoji „Ovdje osvoji regionalni trofej!“, umjesto „Hier neue Wanderschuhe gewinnen!“.
- Početna kartica: بِسْمِ ٱللَّٰهِ, centrirano i veliko (26 pt), bez transliteracije, kao u QuranALP.
- Pohvale: „Elhamdulillah“, „Mašallah“, „Bravo!“, „Svaka čast!“ … (bosanski pravopis za arapske izraze).
- Na odmorištu naizmjence: „Duboko udahni.“, „Ovaj odmor si zaslužio/la.“ (bez „/la“: „Ovaj odmor je zaslužen.“), „Korak po korak do cilja.“
- „Von vorne beginnen“ → „Kreni ispočetka“, s istim pravilom kao u njemačkoj verziji (`restartPath`).
- „Auswendig lernen“ → **„Nauči napamet“**, uz 📌 spremanje i PDF.
- „Meine Wörter“ → **„Moje riječi“**, s preslušavanjem svih naučenih riječi.
- „So funktioniert’s“ → **„Kako ovo radi“**.
- **Citat na ekranu dobrodošlice** je doslovan izvod iz bosanskog Rowwada za 58:11 (prije ugradnje provjeri znak po znak):
  „Allah će na visoke stepene uzdignuti one među vama koji vjeruju i kojima je dato znanje.“ (58:11)

## 7. Bosansko sučelje

- Napravi `app/src/lib/i18n.bs.ts` sa **svim** ključevima iz `i18n.de.ts`. Ključ je i dalje engleski tekst iz koda.
  - Prevedi na prirodan bosanski. Njemački tekst je uzor za smisao i ton, a ne za doslovni prijevod.
  - Tekst neka se obraća korisniku na „ti“.
  - Pazi na rod: izbjegavaj oblike koji traže „-o/-la“ (napiši „Etapa je završena!“, a ne „Završio si etapu!“).
- `tr()` čita `BS`. Prilagodi `app/scripts/check-i18n.mjs` na `i18n.bs.ts`: **nijedan njemački ni engleski tekst ne smije ostati na ekranu.**
- `Intl` formateri su `'bs'` (1.050, „decembar 2026“). Hermes nema svaki locale, pa provjeri na telefonu, a ako treba, formatiraj ručno. Navodnici su „…“.
- Množina za brojeve (1 riječ, 2–4 riječi, 5+ riječi): napravi malu funkciju `plural(n, 'riječ', 'riječi', 'riječi')` umjesto njemačkog `tn`.

## 8. Postavke, Impressum, podrška

- **Izvori** (bosanski):
  - Arapski tekst: Tanzil Project (tanzil.net), Uthmani pismo, CC BY-ND 3.0
  - Oblici riječi i redoslijed: Quranic Arabic Corpus, Kais Dukes (corpus.quran.com), GNU GPL
  - Prijevod značenja: Rowwad Translation Center, QuranEnc.com (bosnian_rwwad v2.0.4-csv.1), bez izmjena
  - Svi snimci (riječi i ajeti, jedan glas): „muallim“, zaibihassan/Quranic-Word-By-Word-Audio-Data na Hugging Faceu (Apache 2.0)
  - Napomena: aplikacija ne nudi tefsir; prikazuje originalni tekst, objavljeni prijevod značenja i značenje svake riječi u njenom ajetu.
- **Impressum:**
  - Ponuđač: Emira Hadzic, Roesslergasse 11/18, 1230 Wien
  - „Ideja, sadržaj i razvoj: Zejd Hadzic“
  - e-mail: wientuzla@gmail.com
- **„Wertschätzung zeigen“ → „Pokaži zahvalnost“**: dobrovoljna napojnica za autora, isti iznosi i isti tekstovi autorice, prevedeni.
  - Proizvodi u novoj aplikaciji na Play Console: `napojnica_1`, `napojnica_10`, `napojnica_25`, `napojnica_50`, `napojnica_100`.
  - Napomena: ništa ne otključava i nije zekat ni sadaka.
  - Merchant profil ostaje Emirin (AT), jer Google ne podržava merchant iz BiH.
- Politika privatnosti na bosanskom, u `docs/store/politika-privatnosti.md` i `.html`, po uzoru na `docs/store/datenschutz.md`.

## 9. Šta se ne smije izgubiti (brzina i sigurnost)

- Potpuno offline: blokiran je `INTERNET` i ostale dozvole, osim BILLING. `allowBackup: false`, `usesCleartextTraffic: false`, a `+native-intent.tsx` vodi svaki vanjski link na `/`.
- Oštećen zapis profila ne smije srušiti aplikaciju. U kodu i git historiji nema ključeva ni lozinki.
- Jedan globalni audio plejer, bez `preload()`; zvuk lekcije se priprema poslije prelaza.
- Napredak se upisuje jednom, na kraju lekcije. **Bez animacije pri otvaranju lekcije.** Lista je virtualizovana.
- Zvuk se kopira, ne pravi se ponovo: `app/assets/audio/v/*.webm` i `wordAudio.ts` iz QuranALP.
- Nema testmodusa ni skrivenih panela u verziji za Play.
- Web dev server na **portu 8083**, da se profili ne miješaju s njemačkom (8082) i engleskom (8081) verzijom.

## 10. Play Store (kad aplikacija bude gotova)

- `docs/store/play-store-bs.md`: naziv „Riječ po riječ kroz Kuran“, kratki opis do 80 znakova, puni opis po uzoru na `play-store-de.md`, ali bez najave kiše bisera.
- Grafike skriptom `docs/store/grafike/src/shoot.mjs`: ikonica 512, feature 1024×500 s tekstom „Korak po korak kroz Bosnu“ i 6 screenshotova 1080×1920 s bosanskim demo-profilom.
- Na istom developer računu se pravi nova aplikacija. Opet treba zatvoreni test s 12 testera kroz 14 dana; vodi me korak po korak, kao za QuranALP.

## 11. Redoslijed rada (commit nakon svakog koraka)

1. Kopija, git, install, čitanje koda.
2. Bosanski Rowwad: parser i provjera 6.236 ajeta.
3. `prepare.mjs` i `candidates.json`.
4. Značenja i primjeri preko subagenata, zatim `check.mjs`, dok ne bude 0 `STOP`.
5. `build.mjs` za `bs` i `text/bs.json`.
6. `i18n.bs.ts`, `check-i18n` bez ijednog nedostajućeg ključa.
7. Ime, logo, ikonica i splash (prvo mi pokaži prijedloge).
8. Put kroz BiH iz `ruta.csv`: imena etapa (moja potvrda), regije, stanice s okrijepom, nagrade, popup poruke, sehara, trofeji obuće, crteži, biseri na stazi.
9. Postavke, Izvori, Impressum, Pokaži zahvalnost, politika privatnosti.
10. Provjere: `npx.cmd tsc --noEmit`, `npx.cmd eslint src`, `node scripts/check-i18n.mjs`.
11. Web preview: dobrodošlica → profil → staza → lekcija → odmorište s okrijepom → cilj etape s nagradom i porukom → kraj regije s trofejem → sehara → Moje riječi → Nauči napamet → postavke. Bez grešaka u konzoli, a zvuk riječi i ajeta radi.
12. Pregled za mene: `docs/pregled-znacenja-bs.md`. **Build tek kad ja kažem.**

## 12. Gotovo je kad

- Svih 1.050 oblika ima bosansko značenje, a svaki primjer ima doslovan izvod iz bosanskog Rowwada.
- Na ekranu nema nijedne njemačke ni engleske riječi.
- Put vodi kroz 6 regija i 21 etapu, od Tuzle do Gazi Husrev-begove džamije. Sve stanice, jela, nagrade, trofeji i poruke iz `ruta.csv` su u aplikaciji, a sve ostalo iz QuranALP radi isto.
- README i `docs/ARHITEKTURA.md` opisuju bosansku verziju, i sve je commitano lokalno.
