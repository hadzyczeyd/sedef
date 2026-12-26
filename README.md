# SEDEF

Aplikacija za učenje **1.050 najčešćih riječi Kurana** na bosanskom jeziku: riječ po riječ, svaka u stvarnim ajetima,
na putu od **21 etape kroz Bosnu i Hercegovinu** (Gradačac → Baščaršija, 6 regija). Internet treba samo za skidanje snimaka riječi.
Android package `app.kuranrijecporijec.ba`.

Lekcija: **nova riječ** → **riječ u ajetima** (dodir na označenu riječ pokazuje njeno značenje u tom ajetu) →
**vježbe** (pronađi riječ u novom ajetu · značenje · dopuni ajet · spoji parove). Svakih 10 riječi je **predah**
(Halal sofra i ponavljanje), na kraju etape **cilj** (znamenitost, dar za seharu), na kraju regije **obuća**.
Nagrada su **biseri** (1–3 po lekciji).

## Izvori

| Šta | Izvor | Uslovi |
|---|---|---|
| Arapski tekst | Tanzil Uthmani | CC BY 3.0 + Tanzil uslovi, navesti izvor |
| Raspored i oblici riječi | Quranic Arabic Corpus 0.4 | GNU GPL |
| Prijevod cijelog ajeta | Rowwad Translation Center, QuranEnc.com `bosnian_rwwad` v2.0.4-csv.1 | **bez izmjena teksta**; uklonjene su samo bilješke lektora i prelomi reda ([docs/greske-u-prijevodu-bs.md](docs/greske-u-prijevodu-bs.md)) |
| Značenja i rečenice primjera | autorski bosanski tekst, `content/bs/authored/etapa-NN.json` | rečenica primjera je doslovni dio Rowwada |
| Sav zvuk | Quran Foundation, `audio.qurancdn.com/wbw` (15.060 riječi) | pisana dozvola: ne ugrađuje se, skida se na telefon, `app/src/lib/qfAudio.ts` |
| Ruta kroz BiH | `content/bs/ruta.csv` (stanice, okrijepe, nagrade) | autor |

Izvori su u `data/sources/`, samo na računaru (nisu u gitu, repozitorij je javan): napraviti rezervnu kopiju.

## Struktura

| Folder | Šta je unutra |
|---|---|
| `app/` | Expo (React Native) aplikacija, ekrani u `app/src/app/` |
| `app/src/lib/i18n.bs.ts` | bosanski tekst sučelja (ključ = engleski tekst iz koda, na ekranu se vidi samo bosanski) |
| `app/scripts/check-i18n.mjs` | provjera da nijedan tekst sučelja nema bez bosanskog prijevoda |
| `content/bs/` | `build-bs.mjs` pravi `app/src/content/text/bs.json`, `ruta.mjs` rutu, `icon-bs.mjs` / `logo-green.mjs` / `logo-sedef.mjs` logo i biser, `ikonica.mjs` ikonicu aplikacije |
| `content/` | `licenses.mjs` ekran s licencama, `privatnost-html.mjs` politika privatnosti kao web-stranica |
| `docs/` | ruta, logo, mockupi, pregled značenja, `store/` sve za Google Play |
| `docs/store/` | `play-store-bs.md` tekstovi, postavke i napomene izdanja, `grafike/` slike, `politika-privatnosti.*`, `objava-korak-po-korak.md` |
| `.github/workflows/aab.yml` | pravi nepotpisan AAB na GitHubu |
| `tools/potpisi-aab.ps1` | potpisuje AAB na računaru |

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

APK/AAB se pravi tek kad korisnik kaže; prije svakog builda povećati `version` / `versionCode` u `app/app.json`.

AAB za Google Play, bez Expo kvote:

1. `git tag aab-<verzija>-<versionCode>` pa `git push origin aab-<verzija>-<versionCode>` (ili GitHub → **Actions → AAB → Run workflow**).
2. Kad build završi: `git fetch origin aab-izlaz`, fajl je `app-release.aab` na toj grani. Poslije preuzimanja granu obrisati.
3. `.\tools\potpisi-aab.ps1 -Ulaz app-release.aab -Izlaz SEDEF-<verzija>-<versionCode>.aab`

Ključ postoji samo na računaru autora (nije u repozitoriju, čuvati rezervnu kopiju). Svaka sljedeća verzija
mora biti potpisana **istim** ključem, pa ne miješati s Expo (EAS) buildom, koji koristi drugi ključ.

Politika privatnosti: https://hadzyczeyd.github.io/sedef-privatnost/ (repozitorij `hadzyczeyd.github.io`; poslije izmjene
`node content/privatnost-html.mjs` i kopirati HTML tamo kao `sedef-privatnost/index.html`).
