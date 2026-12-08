# QuranALP (Deutsch)

**QuranALP** — „QUR’AN APP · Qur’an Traum im Alpen-Raum“. Samostalna aplikacija, nastala iz engleske
verzije (`C:\arabic app`): isti zvuk, ista brzina i sigurnost, ali je **sučelje i sav sadržaj na njemačkom**.
Android package / iOS bundle `app.quranalp.de` (slug `quranalp-de`, scheme `quranalp`), verzija 1.0.0.
Tekstovi za Play Store i Datenschutzerklärung: `docs/store/`.

Uči se **970 oblika riječi** (paket korisnika **QAC-Wortformen DE, G01–G20**; učestalost ≥ 10;
riječ „Allah“ se ne uči posebno), redom po učestalosti (مِن, لَا, …). Uz svaki oblik prikazuju se
ajeti u kojima se javlja, redom: El-Fatiha, pa od sure 114 unazad.

Lekcija: **Neues Wort** → **Das Wort in Versen** (dodir na označenu riječ pokazuje njeno značenje
u tom ajetu) → **Üben** (pronađi riječ u novom ajetu · značenje · dopuni ajet · spoji parove) → **Fertig**.
**20 nivoa** (grupe G01–G20, po 50 oblika); svaki nivo je podijeljen na dionice od 10, a iza svake
dionice je **kamp** („Lager“: ponavljanje tih 10 riječi) koji otvara sljedeću dionicu (98 kampova).
Tema je „ledena“, a boja nivoa se mijenja s visinom (šuma → alpe → snijeg → glečer, vrh na 8.848 m).

Arhitektura i odluke: [docs/ARHITEKTURA.md](docs/ARHITEKTURA.md). Polazni zadatak: [PROMPT_NJEMACKA_APLIKACIJA.md](PROMPT_NJEMACKA_APLIKACIJA.md).

**Profili i nagrade** (lokalno na telefonu, više profila na istom telefonu): XP određuje rang
penjača (Am Einstieg → Bergführer), Juwelen se zarađuju učenjem i troše na perkove
(Serienschild, Doppelte XP). Niz dana je blag: jedan propušten dan se oprašta.
Pravila su u `app/src/lib/perks.ts`. Ikonica: `node content/icon.mjs`.

## Izvori

| Šta | Izvor | Uslovi |
|---|---|---|
| Arapski tekst | Tanzil Uthmani (`quran-uthmani.txt`) | CC BY-ND 3.0, navesti izvor |
| Oblici, značenja, rečenice primjera | paket korisnika QAC-Wortformen DE (`data/sources/de/`) | iz QAC 0.4 |
| Raspored riječi | Quranic Arabic Corpus 0.4 (Kais Dukes) | GNU GPL |
| Prijevod cijelog ajeta | Rowwad Translation Center, QuranEnc.com `german_rwwad` v1.0.16-csv.1 | **bez izmjena teksta** (uslov QuranEnc-a); ispravke tipfelera čekaju odobrenje u `content/text-fixes.json` → `rowwad_pending` (popis u `docs/tippfehler-uebersetzung.md`); navesti izvor i verziju |
| **Sav zvuk** (riječi i ajeti, jedan glas) | HF `zaibihassan/Quranic-Word-By-Word-Audio-Data` (muallim) | Apache 2.0, ugrađeno, radi bez interneta |

- Njemački paket daje značenje samo **ciljnoj riječi** (`target_de`). Ostale riječi ajeta se mogu
  tapnuti (čuje se izgovor), ali bez glose — engleske glose i Saheeh International se ovdje ne koriste.
- 36 primjera ima `de_basis` „nach Rowwad formuliert (Arbeitsübersetzung)“: uz njih piše
  „Arbeitsübersetzung nach Rowwad“, a pravi Rowwad tekst cijelog ajeta je uvijek ispod.
- Rowwad tekst se prikazuje tačno kako je u paketu (i oznaka fusnote „[1]“ u 50:1).

Zvuk je kopiran iz engleske verzije (primjeri su identični: 975 oblika, 3008 primjera, isti ajeti
i pozicije riječi — provjereno, 0 razlika). `content/audio.mjs` ga po potrebi pravi ponovo.

Izvori se drže u `data/sources/` (ne idu u git): `de/` (kopija zip-a `QAC_Formen_DE_G01-G20.zip`),
QAC 0.4, QAC 2.0 (`qac2-*`), Tanzil.

## Struktura

| Folder | Šta je unutra |
|---|---|
| `app/` | Expo (React Native) aplikacija, ekrani u `app/src/app/` |
| `app/src/lib/i18n.de.ts` | njemački tekst sučelja (ključ = engleski tekst iz koda) |
| `app/scripts/check-i18n.mjs` | provjera da nijedan tekst sučelja nema bez njemačkog prijevoda |
| `content/` | `build.mjs` pravi sadržaj (`app/src/content/*.json`, `text/de.json`), `audio.mjs` zvuk, `icon.mjs` ikonica |
| `docs/` | arhitektura |

## Pokretanje

U PowerShellu (`npx.cmd`/`npm.cmd`, jer PowerShell blokira `.ps1`):

```powershell
cd "C:\Projekti\Arabic App Deutsch\app"
npx.cmd expo start          # Expo Go, isti Wi-Fi
npm.cmd run phone           # tunel (radi s bilo koje mreže); ili dvoklik na "Pokreni na telefonu.cmd"
npx.cmd expo start --web --port 8082
```

Web server namjerno ne koristi port 8081 (engleska verzija), da se profili u pregledniku ne miješaju.
Tunel ugasi kad se ne testira.

## Provjere

```powershell
cd "C:\Projekti\Arabic App Deutsch\app"
npx.cmd tsc --noEmit
npx.cmd eslint src
node scripts/check-i18n.mjs     # STOP ako ijedan tekst nema njemački prijevod
```

## Ponovno pravljenje sadržaja

Iz foldera `C:\Projekti\Arabic App Deutsch`:

```powershell
node content/build.mjs        # 970 oblika (bez 5 oblika riječi Allah), 20 nivoa, 98 dionica, 2988 primjera (36 Arbeitsübersetzung)
node content/audio.mjs        # zvuk (treba npm install u content/; inače se ne mijenja)
```

Skripta staje s porukom `STOP:` umjesto da tiho upiše pogrešan podatak
(npr. `target_de` koji nije dio `context_de`, ili dva različita Rowwad teksta za isti ajet).

## Build

APK se pravi tek kad korisnik kaže. Prije prvog builda: konačno ime, pa novi EAS projekat
(`npx.cmd eas-cli@latest init`, upiše `extra.eas.projectId` u `app.json`), zatim
`npx.cmd eas-cli@latest build -p android --profile preview`.
