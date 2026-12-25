# MERDŽAN

Aplikacija za učenje **1.050 najčešćih riječi Kur'ana** na bosanskom jeziku: riječ po riječ, svaka u stvarnim ajetima,
na putu od **21 etape kroz Bosnu i Hercegovinu** (Gradačac → Baščaršija, 6 regija). Radi potpuno bez interneta.
Android package `app.kuranrijecporijec.ba`. Polazni zadatak: [docs/PROMPT_BOSANSKA_APLIKACIJA.md](docs/PROMPT_BOSANSKA_APLIKACIJA.md).

Lekcija: **nova riječ** → **riječ u ajetima** (dodir na označenu riječ pokazuje njeno značenje u tom ajetu) →
**vježbe** (pronađi riječ u novom ajetu · značenje · dopuni ajet · spoji parove). Svakih 10 riječi je **odmorište**
(Halal kiosk i ponavljanje), na kraju etape **cilj** (znamenitost, dar za seharu), na kraju regije **obuća**.
Nagrada su **biseri** (1–3 po lekciji).

## Izvori

| Šta | Izvor | Uslovi |
|---|---|---|
| Arapski tekst | Tanzil Uthmani | CC BY 3.0 + Tanzil uslovi, navesti izvor |
| Raspored i oblici riječi | Quranic Arabic Corpus 0.4 | GNU GPL |
| Prijevod cijelog ajeta | Rowwad Translation Center, QuranEnc.com `bosnian_rwwad` v2.0.4-csv.1 | **bez izmjena teksta**; uklonjene su samo bilješke lektora i prelomi reda ([docs/greske-u-prijevodu-bs.md](docs/greske-u-prijevodu-bs.md)) |
| Značenja i rečenice primjera | autorski bosanski tekst, `content/bs/authored/etapa-NN.json` | rečenica primjera je doslovni dio Rowwada |
| Sav zvuk | HF `zaibihassan/Quranic-Word-By-Word-Audio-Data` (muallim) | Apache 2.0, ugrađeno |
| Ruta kroz BiH | `content/bs/ruta.csv` (stanice, okrijepe, nagrade) | autor |

Izvori se drže u `data/sources/` (ne idu u git).

## Struktura

| Folder | Šta je unutra |
|---|---|
| `app/` | Expo (React Native) aplikacija, ekrani u `app/src/app/` |
| `app/src/lib/i18n.bs.ts` | bosanski tekst sučelja (ključ = engleski tekst iz koda, na ekranu se vidi samo bosanski) |
| `app/scripts/check-i18n.mjs` | provjera da nijedan tekst sučelja nema bez bosanskog prijevoda |
| `content/bs/` | `build-bs.mjs` pravi `app/src/content/text/bs.json`, `ruta.mjs` rutu, `icon-bs.mjs` / `logo-green.mjs` / `logo-merdzan.mjs` logo i biser |
| `content/` | `audio.mjs` zvuk, `licenses.mjs` ekran s licencama |
| `docs/` | zadatak, ruta, logo, mockupi, Play Store |

## Pokretanje i provjere

U PowerShellu (`npx.cmd`/`npm.cmd`):

```powershell
cd "C:\Projekti\Arabic App Bosanski\app"
npx.cmd expo start --web --port 8083
npx.cmd tsc --noEmit
npx.cmd eslint src
node scripts/check-i18n.mjs
```

Sadržaj ponovo (iz `C:\Projekti\Arabic App Bosanski`): `node content/bs/build-bs.mjs`, licence: `node content/licenses.mjs`.
Skripte staju s porukom `STOP:` umjesto da tiho upišu pogrešan podatak.

## Build

APK/AAB se pravi tek kad korisnik kaže; prije svakog builda povećati `version` / `versionCode`.
