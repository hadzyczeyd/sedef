# Pravni pregled QuranALP (stanje 21. 11. 2026)

> Ovo je stručna provjera, a ne pravni savjet. Za porez pitaj poreznog savjetnika u BiH.

## Sažetak

| Tema | Stanje | Šta treba |
|---|---|---|
| Impressum (pružalac usluge) | ✅ pružateljica Emira Hadzic, Roesslergasse 11/18, 1230 Wien (vlasnica developer naloga i merchant profila s AT računom); autor Zejd Hadzic (Idee, Inhalte, Entwicklung) | ❗ **e-mail adresa je obavezna**, još fali; preporuka: kratak pisani dogovor autor ↔ pružateljica (pravo objave i donacije) |
| Datenschutzerklärung (DSGVO) | ✅ napisana, uključene donacije, nadzorna tijela AT/DE/CH, napomena o čl. 27 DSGVO | objaviti na javnoj adresi i link upisati u Play Console |
| Copyright | ✅ „© 2026 Zejd Hadzic“ u postavkama i u Datenschutzerklärung | – |
| Open-Source licence (MIT, BSD, Apache …) | ✅ ekran „Open-Source-Lizenzen“: 558 paketa s tekstom licence | nakon novih paketa: `node content/licenses.mjs` |
| Tanzil (arapski tekst) | ✅ izvor, link tanzil.net i puna napomena o autorskim pravima; tekst nije mijenjan | – |
| Quranic Arabic Corpus (GPL) | ⚠️ izvor, link i napomena su tu | GPL traži da izvedeni podaci budu dostupni pod GPL-om; najjednostavnije je **pitati Kais Dukesa / corpus.quran.com** |
| QuranEnc / Rowwad (njemački prijevod) | ✅ tekst je original; ispravke čekaju u `rowwad_pending` | poslati QuranEnc-u listu tipfelera i pitati za donacije |
| Snimci „muallim“ (Apache 2.0) | ✅ tekst licence Apache 2.0 je u aplikaciji | ⚠️ provjeriti ko je učač i da li dataset smije dati ta prava |
| Donacije (Google Play) | ✅ developer nalog i merchant profil na Emiru Hadzic (AT), isplata na AT račun | Google javno prikazuje njenu adresu (po DSA i telefon/e-mail) na stranici aplikacije; prihod prijavljuje ona u AT |
| OS-Plattform (EU) | ✅ ugašena 20. 7. 2025, link više nije potreban | – |

## 0. Odluka (21. 11. 2026)

- **Pružateljica i vlasnica naloga:** Emira Hadzic, Roesslergasse 11/18, 1230 Wien (AT račun).
- **Autor (Idee, Inhalte, Entwicklung):** Zejd Hadzic, Tuzla. Javno ime developera na Google Play: Zejd Hadzic.
- Tačke 1 i 2 objašnjavaju zašto je tako: Zejd kao pružalac iz BiH ne bi mogao primati donacije.

## 1. Impressum s adresom u Bosni

- U Impressumu mora stajati **stvarno prebivalište**, i to je sada Tuzla. Kućni broj je dio pune adrese za službenu poštu („ladungsfähige Anschrift“), pa ga treba dopisati.
- Pošto pružalac nije u EU, načelo zemlje porijekla ne važi. Za korisnike u Njemačkoj, Austriji i Švicarskoj vrijede zahtjevi tih zemalja: ime, puna adresa, e-mail, predmet. Isti Impressum ih pokriva.
- **DSGVO** važi i za pružaoca izvan EU koji nudi aplikaciju u EU (čl. 3 st. 2). Predstavnik u EU (čl. 27) inače je obavezan, ali postoji izuzetak za rijetku obradu malog rizika. QuranALP sam ne prikuplja podatke, pa izuzetak važi. To je navedeno u Datenschutzerklärung.

## 2. Plaćanje (donacije) iz Bosne i Hercegovine

- Google Play u svojoj tabeli zemalja navodi BiH kao zemlju u kojoj se **može registrovati developer**, ali **ne i merchant**. Iz BiH se zato ne može napraviti Zahlungsprofil, pa ni primati novac preko Google Play (ni donacije ni plaćene aplikacije).
- Austrijski bankovni račun ne pomaže sam po sebi: zemlja merchant profila mora biti zemlja u kojoj stvarno živiš ili imaš firmu, i ista adresa se javno prikazuje.
- **Mogućnosti:**
  - **(a)** objaviti aplikaciju **bez donacija** (pločica i dugme za kafu se sakriju; kod ostaje spreman i uključi se jednim potezom);
  - **(b)** donacije preko **firme ili osobe u podržanoj zemlji** (npr. Austrija), koja je tada i pružalac u Impressumu;
  - **(c)** donacije **izvan aplikacije** (vlastita web-stranica s PayPalom ili sl.), a u aplikaciji bez linka za plaćanje (Google pravila).
- **Privatna osoba (18 godina, učenik, bez firme):** u Play Console je to „Persönliches Konto“. Merchant profil na privatno ime vezan je za **zemlju prebivališta**, a to je BiH, i ta zemlja nije podržana.
- **Uplata na austrijski račun:** Google isplaćuje na račun u zemlji merchant profila. Austrijski račun bi radio samo uz austrijski merchant profil, a za to treba stvarno prebivalište (ili firma) u Austriji. Upisivanje austrijske adrese bez prebivališta krši uslove Googlea i Impressum. Moguće je:
  - da **punoljetna osoba koja stvarno živi u Austriji** (npr. član porodice) bude vlasnik developer naloga i merchant profila s austrijskim računom; tada je **ona pružalac u Impressumu**, a ti si autor;
  - ili donacije bez Google Play-a, preko vlastite web-stranice (bankovna uplata na AT račun / PayPal), bez linka u aplikaciji.
- Porez na prihode iz inostranstva u BiH: pitaj poreznog savjetnika (FBiH).
- Bilježi sve isplate i izvještaje (rok čuvanja dokumentacije).

## 3. Njemački prijevod (QuranEnc / Rowwad), važno

Uslovi za ponovno objavljivanje na QuranEnc.com:

- zabranjeno je mijenjati, dodavati ili brisati sadržaj
- obavezno je navesti QuranEnc kao izvor
- treba navesti broj verzije
- tekst treba ažurirati prema najnovijoj verziji
- ne smije biti neprimjerenih reklama
- primjedbe treba javiti QuranEnc-u

Šta to znači za aplikaciju:

- Navođenje izvora i verzije postoji, a reklama nema.
- **Ispravke tipfelera (18 ajeta) i rečenice „preise mit Lob deinen Herrn“** su izmjena teksta. **Preporuka:**
  - **(a)** napisati QuranEnc-u, poslati listu iz `docs/tippfehler-uebersetzung.md` i pitati smije li aplikacija prikazivati ispravljeni tekst, **ili**
  - **(b)** dok ne odgovore, vratiti originalni tekst (ispravke ostaju spremne u `content/text-fixes.json` i mogu se jednim potezom ponovo uključiti).
- Za komercijalnu upotrebu (donacije) uslovi nisu jasni, pa i to treba pitati u istom mailu.
- 36 „Arbeitsübersetzungen nach Rowwad formuliert“ su tvoje formulacije na osnovu Rowwada. I za njih je najsigurnije pitati QuranEnc.

## 4. Google Play

- Nalog za developere (privatna osoba): provjera identiteta, zatvoreni test sa 12 testera tokom 14 dana.
- Formulari: Datenschutz-URL, Data safety, starosna ocjena (IARC), ciljna grupa, „Enthält Werbung: Nein“, „In-App-Käufe: Ja“.
- Proizvodi za Projektunterstützung: `trinkgeld_1`, `trinkgeld_10`, `trinkgeld_25`, `trinkgeld_50`, `trinkgeld_100`, svi kao verbrauchbar (vidi `play-store-de.md`).

## Izvori

- [WKO – Website-Impressum (nicht im Firmenbuch)](https://www.wko.at/internetrecht/website-impressum-nicht-im-firmenbuch)
- [USP – Offenlegungspflicht gemäß § 25 Mediengesetz](https://www.usp.gv.at/brancheninformationen/information-und-kommunikation/offenlegungspflicht-gemaess-para-25-mediengesetz.html)
- [WKO OÖ – OS-Plattform eingestellt](https://www.wko.at/ooe/news/os-plattform)
- [IHK Osnabrück – OS-Plattform seit 20.07.2025 eingestellt](https://www.ihk.de/osnabrueck/recht-und-fair-play/recht/internetrecht/einstellung-os-plattform-6474562)
- [QuranEnc – Bedingungen für die Wiederveröffentlichung](https://quranenc.com/bs/browse/afar_hamza)
- [Google Play – Supported locations for developer & merchant registration](https://support.google.com/googleplay/android-developer/answer/9306917)



