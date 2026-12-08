# QuranALP (Deutsch) — arhitektura (v0.1, 2026-11-15)

Ime i znak: **QuranALP** (planine sa stazom iznad otvorene knjige; „Quran“ tamnozeleno, „ALP“ zlatno),
podnaslov „QUR’AN APP / Qur’an Traum im Alpen-Raum“. Koristi se ORIGINALNA slika loga
(`app/assets/images/logo-original.png`, bez izmjena); `node content/icon.mjs` iz nje izreže znak, cijeli logo,
ikonice i splash.

Samostalna mobilna aplikacija (Expo / React Native), **na njemačkom**, u stilu Duolinga, za učenje
kur'anskih riječi **iz konteksta**. Kopija engleske verzije (`C:\arabic app`, v0.3) s njemačkim
sadržajem i sučeljem; kod, zvuk, brzina i sigurnost su isti.

## 1. Odluke korisnika

| Tema | Odluka |
|---|---|
| Proizvod | Posebna aplikacija, potpuno na njemačkom (sučelje, značenja, rečenice, prijevod); package `app.quranalp.de` (slug `quranalp-de`, scheme `quranalp`) |
| Šta se uči | Lekcija = jedan **oblik riječi** (QAC-Wortformen), 970 oblika redom po učestalosti (≥ 10 pojava); riječ „Allah“ (5 oblika) se ne uči posebno — to svi znaju |
| Kontekst | Ajeti u kojima se oblik javlja: **El-Fatiha, pa od sure 114 unazad** (`surahRank = s===1 ? 0 : 115-s`) |
| Napredovanje | 20 nivoa = grupe G01–G20; dionice od 10 oblika, iza svake **kamp** (98 ukupno) |
| Ciljna grupa | Mladi (Duolingo stil), ali dovoljno jednostavno i za starije |
| Niz dana | Blag: samo pohvale, jedan propušten dan se oprašta, štitovi čuvaju više |
| Animacija | Bez animacije pri otvaranju lekcije |
| Tefsir | Ne nudi se; samo originalni tekst, objavljeni prijevod i značenje riječi u ajetu |

## 2. Sadržaj (`content/build.mjs`)

Ulaz: `data/sources/de/QAC_Formen_G01..G20.json` (ključevi `FORMS`, `EXAMPLES`) + Tanzil i QAC 0.4
za arapske riječi i njihov redoslijed (`content/quran.mjs`, `ayahWords`). Kad Tanzil i QAC različito
dijele ajet, uzima se `arabic_text` iz paketa ako se broj riječi slaže.

Izlaz:

- `app/src/content/lessons.json`, `levels.json`, `surahs.json` — struktura (identična engleskoj, pa i zvuk odgovara 1:1);
- `app/src/content/text/de.json`:
  - `forms[key] = { meaning: meaning_de, short: dio prije „;“, pos: pos_de, grammar: grammar_de }`
  - `ex[id] = [context_de, istaknuti dio, 1 ako je de_basis „nach Rowwad formuliert (Arbeitsübersetzung)“, značenje ispod riječi?, pojavljivanje?]`
  - istaknuti dio je `target_de`, osim za 277 primjera ispravljen u `content/target-fixes.json` (pregled svih 2988 primjera
    prema QAC word-by-word: `target_de` je često obuhvatao i susjedne riječi ili drugu riječ, npr. أَنْ → „vielleicht ist
    euch etwas zuwider“). Istaknuti dio je uvijek cijela riječ u rečenici (aplikacija ga traži kao cijelu riječ, ne „in“ u
    „bringen“); prazan je kad rečenica tu riječ ne prevodi posebno — tada se ispod arapske riječi vidi samo značenje.
  - `verses[ref] = ayah_de_rwwad` — tačno kako je u paketu
  - `levels[i] = { name: LEVEL_NAMES.de[i], subtitle: "Wörter a–b nach Häufigkeit" }`

Glose: njemački paket ima značenje samo za ciljnu riječ. Ostale riječi ajeta imaju `gloss: ''` —
mogu se tapnuti (izgovor), ali se ispod njih ništa ne prikazuje. Posljedica: „spoji parove“ u prvim
lekcijama nema dovoljno parova (traži ≥ 3 riječi sa značenjem), pa se tamo umjesto njega dodaje
„Hör zu und tippe“; kad se nauči nekoliko riječi, parovi se slažu od ranije naučenih.

Provjere u skripti (`STOP:`): 20 grupa, poznat `de_basis`, `target_de` je dio `context_de`,
isti Rowwad tekst za isti ajet u svim primjerima, ciljna riječ u izvodu.

## 3. Sučelje i jezik

- Svi tekstovi sučelja prolaze kroz `tr()` (`app/src/lib/i18n.ts`); ključ je engleski tekst,
  prijevod je u `i18n.de.ts`. U razvoju se nedostajući ključ javi u konzoli.
- `app/scripts/check-i18n.mjs` skuplja ključeve iz `tr()`/`tn()` i tabela (značke, rangovi, perkovi,
  zone, veličine teksta, pohvale, koraci) i staje ako ijedan nema prijevod, ako se `{varijable}` ne
  slažu ili ako JSX tekst zaobilazi `tr()`.
- `Intl` formateri su `'de'` (8.848 m, „November 2026“); navodnici „…“.
- `Fragment.tsx`: arapski ajet 30 pt (× veličina teksta); rečenica primjera 16, „Ganzer Vers“ 13 (sitnije).
  Izvor (Rowwad, QuranEnc.com, i da su neke rečenice Arbeitsübersetzung nach Rowwad) se navodi samo jednom,
  u Quellen (postavke) — nikad kod ajeta.

## 3a. Etape (lista „20 Etappen – Quran-Wortwanderung“)

- Imena nivoa = imena etapa (Tal, Wiese, Waldanfang … Gipfel) u `content/quran.mjs`; u sučelju „Etappe n“.
- `theme.ts` → tabela `ETAPPEN`: predio (`tal`, `wiese`, `wald`, `lichtung`, `alm`, `hang`, `fels`, `hoch`, `gipfel`),
  simbol, odmorište i boja. Boja prati pejzaž: zelena dolina → tamna šuma → žućkasta alm → obronak →
  sivo-plavo stijenje → ledeno plavi vrh.
- `EtappeIcon.tsx`: simboli iz priloženih ikona (tamnozeleni krug, bijeli znak), nacrtani kao vektor.
  Priloženi PNG-ovi su bili loše izrezani (odsječeni krugovi, ostaci pozadine), pa se ne koriste direktno.
  Ikona stoji na kartici „Du bist hier“, u zaglavlju scene svake etape i u „Meine Wörter“.
- `EtappeArt.tsx`: ilustracija svake od 20 etapa prema opisu iz liste (Tal s rijekom i selom, Wiese s cvijećem,
  Waldanfang s putokazom, Tiefer Wald, Waldweg, Lichtung, Waldsteig, Forstweg, Alm, Berghang, Aussichtspunkt s klupom,
  Pfad, Hangweg, Felsweg, Bergsteig, Hochgebirge, Höhensteig, Gipfelpfad, Letzter Aufstieg, Zum Gipfel (vrh iznad oblaka);
  nazivi se ne ponavljaju i nijedna etapa se ne zove kao odmorište — Rastplatz/Waldhütte/Almhütte/Berghütte su samo odmorišta). Stil: minimalistički, jednostavni
  oblici, nježne boje, jasne staze; bez državnih zastava. Tri sloja (daleko/srednje/naprijed) za parallax.
- Čvorovi riječi na stazi: par planinarskih cipela kao korak (`BootIcon`), blijed dok čvor nije dostignut, punih boja kad jeste.
- Kraj etape: Wanderabzeichen (`HikeBadge`, znak etape u znački s trakama) umjesto pehara, naslov iz `LEVEL_DONE`
  („Die erste Etappe durch das Tal ist geschafft!“), rečenica iz `LEVEL_CHEER` (prazno za većinu etapa) i
  „Bravo! n Etappen … p % des Wortschatzes dieser App“. Na odmorištu naizmjence: „Tief durchatmen.“,
  „Du hast dir deine Rast redlich verdient.“, „Schritt für Schritt zum Ziel.“
- 📌 Speichern stoji uz svaki primjer ajeta (lekcija, vježbe, odmorište, ponavljanje — `PinButton`); isti dio ajeta
  (iste riječi) se sprema samo jednom, i kad je primjer u više lekcija.
- Značenja riječi bez stručnih pojmova arapske gramatike: `content/meaning-fixes.json` (79 oblika); red „Grammatik“ ostaje.
- `EtappeSign.tsx`: Hinweistafel (drvena tabla) na početku svake etape — samo simbol pejzaža i „Etappe n“.
  Opisi iz liste služe samo kao predložak za crteže, ne prikazuju se. Traka „START“ na Tal, „50 % ERREICHT“ na
  Aussichtspunkt; na kraju puta tabla „Gipfel“ s trakom „ZIEL“ / „ZIEL ERREICHT“.
- Lekcija, odmorište i ponavljanje: u dnu ekrana blijeda verzija pejzaža trenutne etape (`EtappeBackdrop`,
  `Screen etappe={n}`), da izgled prati etapu i van staze.
- Pozadina staze: boja tla etape (`groundOf`) prelazi u boju sljedeće, od starta do cilja; staza je traka pijeska
  (u snijegu svijetla), uz svaki čvor ukras predjela (`Scenery.tsx` → `Deco`).
- Međukoraci (kampovi) nose ime i znak odmorišta prema pejzažu u pozadini (`REST` u `theme.ts`, `restOfCamp`):
  Tal/Wiese → Rastplatz (klupa), Wald → Waldhütte, Lichtung → Schutzhütte, Forstweg → Forsthütte (kuća),
  Alm → Almhütte (cvijet), od Berghang dalje → Berghütte (kuća);
  zadnji na Gipfel „Ziel erreicht“ (zastava). Kraj odmorišta: „Waldhütte erreicht!“ itd. sa simbolom. Znak (`SymbolIcon`) stoji na čvoru staze, na dugmetu „Weiter zum
  Rastplatz / zur Waldhütte …“ i na ekranu „… erreicht!“. Riječ „Lager“ i ikona logorske vatre se više ne koriste.
  Značke etapa: Erste Etappe, Waldweg, Aussichtspunkt, Wanderprofi, Gipfel — sa istim znakovima.
  Valuta se zove „Juwelen“.
  Mijenja se samo izgled; struktura (970 riječi, odmorište iza svakih 10) ostaje ista.
  Struktura učenja je ista (kamp iza svakih 10 riječi).

## 4. Lekcija, kamp, ponavljanje

1. **Neues Wort** — arapski oblik, izgovor, „Kommt n-mal im Quran vor“, vrsta riječi
2. **Das Wort in Versen** — ajeti; tap na označenu riječ otkriva značenje, prijevod sakriva cilj dok se riječ ne tapne; ▶ uči ajet riječ po riječ
3. **Üben** (do 4) — pronađi u novom ajetu · značenje · dopuni ajet · spoji parove
4. **Fertig** — XP, Juwelen, zvjezdice, dnevni cilj, značke, značenje + gramatika, „Nächstes Wort“ / „Weiter zum Rastplatz“ (ime odmorišta)

Naučene riječi u ajetu su označene zlatno (veza `Word.form` iz `spelling_variants`). Kartica riječi (LingQ) je bila dodana pa uklonjena — korisnik: pretrpano.

Slabe riječi (kao Anki): pri ponavljanju idu prvo najranije, a među njima slabije (tačnost odgovora).
Kad ništa nije na redu, a ima riječi s tačnošću < 75 % ili tek pogrešnih, na početnoj je „Schwache Wörter üben (n)“.

Kamp (`/kamp/[id]`): spoji parove + do 8 pitanja za 10 riječi dionice. Ponavljanje: SRS po obliku
(1, 3, 7, 14, 30, 60, 120 dana); prepoznavanje u novom ajetu vrijedi više. Napredak se upisuje jednom na kraju.

„Von vorne beginnen“ (Profile, uz potvrdu; vidi se tek kad ima završenih koraka): npr. poslije pauze put kreće od Etappe 1 —
brišu se naučene riječi, završene lekcije/odmorišta, Fähnchen i ocjene „auswendig“; Höhenmeter, Bergkristalle, Wandertage,
Wandernadeln, 📌 gespeicherte Verse i postavke ostaju (`restartPath` u `progress.tsx`).

## 5. Tehnika, brzina, sigurnost

Expo SDK 58, expo-router, expo-audio (jedan globalni plejer, bez `preload()`, priprema zvuka ~380 ms
poslije prelaza), reanimated, expo-sqlite (na webu localStorage). Fontovi ugrađeni pri buildu,
samo `arm64-v8a`, R8, shrink resources. Potpuno offline (blokirani INTERNET i ostale dozvole),
`allowBackup: false`, `usesCleartextTraffic: false`, `+native-intent.tsx` vodi svaki vanjski link na `/`.

## 6. Otvoreno

- iOS ikonica `assets/expo.icon` je još stara (važno samo za iPhone)
- Aplikacija svuda kaže 970 riječi (broj se računa iz sadržaja)
- Novi EAS projekat (`eas init`) i build — tek kad korisnik kaže; `eas.json` → `production` pravi AAB za Play Store
- Prije objave: dozvole QuranEnc (Arbeitsübersetzungen), QAC (GPL), porijeklo zvuka; Datenschutzerklärung na javnoj adresi
- Ime učača „muallim“ snimaka nije navedeno u datasetu — provjeriti prije objave
