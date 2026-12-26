# Pravni pregled – SEDEF (stanje 26. 12. 2026.)

> Ovo je pregled za pripremu objave, a ne pravni savjet. Za porez pitaj poreznog savjetnika.

| Tema | Stanje | Šta još treba |
|---|---|---|
| Impresum | u aplikaciji i u politici privatnosti: Emira Hadzic, Beč (pružateljica); autor Zejd Hadzic | kratak pisani dogovor autor ↔ pružateljica (pravo objave i prihodi) |
| Politika privatnosti (GDPR) | napisana, `politika-privatnosti.md` / `.html` | objaviti na javnoj adresi, link upisati u Play Console |
| Autorska prava | „© 2026 Zejd Hadzic“ u postavkama | – |
| Open-source licence | ekran „Open-source licence“ | poslije promjene paketa: `node content/licenses.mjs` |
| Tanzil (arapski tekst) | izvor i napomena su u aplikaciji, tekst nije mijenjan | – |
| Quranic Arabic Corpus (GPL) | izvor i napomena su u aplikaciji | GPL traži da izvedeni podaci budu dostupni; najsigurnije je pitati corpus.quran.com |
| Rowwad / QuranEnc | navedeni izvor i verzija; uklonjene samo bilješke lektora, dupli tekst i prelomi reda | javiti QuranEnc-u listu iz `docs/greske-u-prijevodu-bs.md` i pitati za dobrovoljnu podršku u aplikaciji |
| Snimci riječi s Quran.com (Quran Foundation) | pisana dozvola e-mailom (decembar 2026): ne ugrađuju se, skidaju se tek kad korisnik izabere kako, stoje u privatnoj memoriji, mogu se obrisati, navodi se „Quran data provided by Quran Foundation“ | mail čuvati. Ako dozvola prestane: `QF_ALLOWED = false` u `lib/qfAudio.shared.ts` i nova verzija |
| Podrška preko Google Playa | nalog i platni profil na Emiru Hadzic (Austrija) | prihod prijavljuje ona u Austriji |

## Zašto je pružateljica u Austriji

- Google Play dozvoljava developer nalog iz BiH, ali po provjeri iz novembra 2026. ne i platni profil. Iz BiH se zato podrška preko Google Playa ne bi mogla primati.
- Zemlja platnog profila mora biti zemlja u kojoj vlasnik naloga stvarno živi, i ta adresa se javno prikazuje.

## Uslovi QuranEnc-a za ponovno objavljivanje

- sadržaj se ne mijenja, ne dodaje i ne briše
- navodi se izvor i broj verzije
- tekst se ažurira prema najnovijoj verziji
- nema neprimjerenih reklama
- primjedbe se javljaju QuranEnc-u

## Izvori

- [WKO – impresum na internetu](https://www.wko.at/internetrecht/website-impressum-nicht-im-firmenbuch)
- [USP – § 25 MedienG](https://www.usp.gv.at/brancheninformationen/information-und-kommunikation/offenlegungspflicht-gemaess-para-25-mediengesetz.html)
- [Google Play – zemlje za developere i platne profile](https://support.google.com/googleplay/android-developer/answer/9306917)
- [QuranEnc](https://quranenc.com/bs/browse/afar_hamza)
