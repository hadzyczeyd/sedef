# Objava QuranALP na Google Play – korak po korak

_Stanje: 21. 11. 2026. Ko radi šta: **[Z]** Zejd, **[E]** Emira (vlasnica naloga), **[C]** Claude._
_Nazivi u Play Consoleu su na njemačkom, kako ih vidi Emira._

---

## Faza A – Priprema (prije Googlea)

1. **[Z] Testiraj APK na telefonu.** Provjeri zvuk, rad u Flugmodusu, izgled, kraj etape i postavke. Javi greške (najbolje sa screenshotom).
2. **[C] Ispravim greške iz testa.**
3. **[Z/E] Pošalji e-mail adresu za Impressum.** **[C]** je upisuje u aplikaciju, u Datenschutzerklärung i u Store tekst.
4. **[C] Pripremim:**
   - novi **AAB** (fajl za Play Store),
   - **ikonicu 512×512**,
   - **Feature-Grafik 1024×500**,
   - **4–8 screenshota**,
   - **Datenschutzerklärung kao HTML stranicu**.
5. **[Z] Objavi Datenschutzerklärung na javnoj adresi.** Najlakše je Google Sites (besplatno) ili GitHub Pages. Zapiši link, jer ga Google traži.

## Faza B – Google nalog (Emira)

6. **[E]** Otvori **play.google.com/console** i prijavi se Google nalogom.
   - Izaberi **„Entwicklerkonto erstellen“ → „Für mich selbst“** (lični nalog).
   - Plati jednokratno **25 USD**.
7. **[E] Provjera identiteta:**
   - ime, adresa (Roesslergasse 11/18, 1230 Wien), telefon i e-mail,
   - fotografija lične karte ili pasoša,
   - potvrda da ima **Android telefon** (preko aplikacije Play Console na telefonu).
   - Provjera traje od nekoliko sati do nekoliko dana.
8. **[E] Ime developera (javno):** upiši **Zejd Hadzic**.
9. **[E] Zahlungsprofil (merchant):**
   - Play Console → **Einrichtung → Zahlungsprofil**: ime, adresa u Austriji i **austrijski IBAN**.
   - Google tu uplati 1–2 mala probna iznosa, koje treba potvrditi.
10. **[E] Status „Händler“ (Trader, EU zakon DSA):**
    - Izaberi **„Ich bin Händler“**, jer aplikacija ima donacije.
    - Google tada **javno prikazuje adresu, telefon i e-mail** na stranici aplikacije.

## Faza C – Napraviti aplikaciju u Play Consoleu

11. **[E] „App erstellen“:**
    - Name: **QuranALP**
    - Standardsprache: **Deutsch – de-DE**
    - App
    - **Kostenlos**
    - potvrdi smjernice
12. **[E] „App einrichten“ (lista na kontrolnoj tabli).** Tekstovi su u `docs/store/play-store-de.md`:
    - **Datenschutzerklärung:** link iz koraka 5
    - **App-Zugriff:** „Alle Funktionen ohne Einschränkungen verfügbar“
    - **Werbung:** Nein
    - **Einstufung des Inhalts (IARC):** upitnik, kategorija „Bildung/Referenz“, sve „Nein“; digitalne kupovine: Ja (samo donacije)
    - **Zielgruppe:** 13 Jahre und älter
    - **Datensicherheit (Data safety):** „Erhebt keine Daten“; za Kaufverlauf vidi napomenu u `play-store-de.md`
    - **Behörden-, Finanz-, Gesundheits-, Nachrichten-App:** Nein
13. **[E] Store-Eintrag (Hauptinhalt):**
    - Titel: **QuranALP – Quran-Wörter lernen**
    - Kurzbeschreibung i Beschreibung: iz `play-store-de.md`
    - ikonica, Feature-Grafik i screenshoti iz koraka 4
    - Kategorie: **Bildung**
    - Kontakt-E-Mail
14. **[E] Länder:** Deutschland, Österreich, Schweiz, Liechtenstein, Luxemburg i Belgien. Mogu se dodati i ostale zemlje, a jezik aplikacije je njemački.

## Faza D – Testovi

15. **[E] Interner Test** (brzo, samo za vas):
    - **Testen → Interner Test → Neuer Release**, i učitaj AAB iz koraka 4. App-Signatur durch Google Play je **uključena**.
    - Pod **Tester** upiši svoj i Zejdov Gmail.
    - Nakon prvog učitavanja AAB-a otvori **Monetarisieren → In-App-Produkte** i napravi 5 proizvoda: `trinkgeld_1`, `trinkgeld_10`, `trinkgeld_25`, `trinkgeld_50`, `trinkgeld_100`, svi kao **„Verbrauchbar“**, s cijenama 1, 10, 25, 50 i 100 €. Proizvodi se mogu napraviti tek kad je učitan AAB s dozvolom za naplatu.
    - Pod **Einstellungen → Lizenztests** upiši iste Gmail adrese, pa se pri testu donacija ništa ne naplaćuje.
    - **[Z]** Instaliraj aplikaciju preko linka za interni test i provjeri Einstellungen → Wertschätzung zeigen (Projektunterstützung).
16. **[E] Geschlossener Test** (ovo Google traži za objavu):
    - **Testen → Geschlossener Test → Track erstellen**, i učitaj isti AAB.
    - Tester: lista s **najmanje 12 (bolje 14–15) Gmail adresa**.
    - Pošalji im **Opt-in-Link**. Svaki tester klikne „Tester werden“ i instalira aplikaciju iz Play Storea.
    - **14 dana** testeri ostaju prijavljeni i povremeno otvore aplikaciju. Ne moraju proći cijeli sadržaj.
    - Zamoli 2–3 testera da pošalju kratku povratnu informaciju preko Play Storea.
    - Ako nešto popravimo, **[C]** napravi novi AAB, a Emira ga učita u isti track.
17. **[E] Nakon 14 dana: „Zugriff auf Produktion beantragen“.** Kratko odgovori kako su testeri pronađeni, šta su javili i šta je popravljeno. Google odgovara u roku od nekoliko dana.

## Faza E – Javna objava

18. **[E] Produktion → Neuer Release:**
    - učitaj isti (ili novi) AAB,
    - Versionshinweise: „Erste Veröffentlichung“,
    - **„Zur Überprüfung senden“**.
19. Google pregleda aplikaciju (obično 1–7 dana). Nakon toga je **aplikacija javno na Google Playu**. 🎉

## Poslije objave

- **Nova verzija:** **[C]** poveća broj verzije i napravi novi AAB, **[E]** ga učita u Produktion (ili prvo u interni test).
- **Uplate:** Google ih isplaćuje mjesečno na AT račun (Zahlungsprofil → Auszahlungen).
- **Preporučeno:** e-mail QuranEnc-u (lista tipfelera i pitanje o donacijama) i Quranic Arabic Corpusu (GPL).
- **Pisani dogovor** Zejd ↔ Emira: autorska prava ostaju Zejdu, a Emira smije objaviti aplikaciju i primati donacije.
