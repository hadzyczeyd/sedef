# Objava aplikacije SEDEF na Google Play – korak po korak

_Stanje: 26. 12. 2026. Ko radi šta: **[Z]** Zejd, **[E]** Emira (vlasnica naloga), **[C]** Claude._
_U zagradama su nazivi iz engleske verzije Play Consolea. Ako developer nalog već postoji (QuranALP), faza B se preskače._

## Faza A – Priprema

1. **[Z]** Testiraj APK na telefonu: prvo pokretanje (izbor zvuka, vodič), skidanje zvuka, rad bez interneta poslije skidanja, kraj etape, Halal sofra, PDF, postavke.
2. **[C]** Ispravi greške iz testa.
3. **[C]** Napravi AAB, ikonicu 512×512, naslovnu sliku 1024×500 i screenshote iz završne verzije.
4. **[Z]** Objavi `politika-privatnosti.html` na javnoj adresi (npr. GitHub Pages ili Google Sites) i zapiši link.

## Faza B – Google nalog

5. **[E]** Na play.google.com/console otvori lični nalog i plati jednokratnu naknadu.
6. **[E]** Potvrdi identitet: ime, adresa, telefon, e-mail, dokument.
7. **[E]** Javno ime developera: **Zejd Hadzic**.
8. **[E]** Platni profil (Payments profile): adresa u Austriji i austrijski IBAN.
9. **[E]** Status trgovca (Trader, EU zakon DSA): da, jer aplikacija ima kupovine. Google tada javno prikazuje adresu, telefon i e-mail.

## Faza C – Nova aplikacija u Play Consoleu

10. **[E]** Create app: naziv, jezik, „App“, „Free“. Svi tekstovi su u `play-store-bs.md`.
11. **[E]** Popuni listu „Set up your app“:
    - politika privatnosti: link iz koraka 4
    - pristup aplikaciji: sve funkcije dostupne bez ograničenja
    - reklame: ne
    - starosna ocjena, ciljna grupa (13+) i Data safety: prema `play-store-bs.md`
12. **[E]** Stranica aplikacije: naziv, opisi, slike, kategorija, kontakt.
13. **[E]** Zemlje: Bosna i Hercegovina, Hrvatska, Srbija, Crna Gora, Sjeverna Makedonija, Slovenija, Austrija, Njemačka, Švicarska, Švedska, SAD i druge po želji.

## Faza D – Testovi

14. **[E]** Interni test: učitaj AAB i upiši svoj i Zejdov Gmail kao testere.
15. **[E]** Napravi **i aktiviraj** 5 proizvoda `napojnica_1`, `_10`, `_25`, `_50`, `_100` (moguće tek kad je AAB učitan). Pod „License testing“ upiši iste Gmail adrese, pa se pri testu ništa ne naplaćuje.
16. **[Z]** Instaliraj preko linka za interni test i provjeri „Pokaži zahvalnost“.
17. **[E]** Zatvoreni test: najmanje 12 testera, 14 dana bez prekida (pravilo za nove lične naloge). Provjeri u Play Consoleu vrijedi li to i za ovu aplikaciju.
18. **[E]** Nakon 14 dana zatraži pristup produkciji (Apply for production) i kratko odgovori na pitanja o testu.

## Faza E – Javna objava

19. **[E]** Production → novo izdanje: AAB, naziv i napomena izdanja iz `play-store-bs.md`, pošalji na pregled.
20. Google pregleda aplikaciju. Nakon odobrenja je javna.

## Poslije objave

- Nova verzija: **[C]** poveća broj verzije i napravi AAB, **[E]** ga učita.
- Dugme „Preporuči aplikaciju“ radi tek nakon objave, jer vodi na stranicu u Google Playu.
