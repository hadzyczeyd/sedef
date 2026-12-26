# Mail za Quran Foundation: snimci pojedinačnih riječi

Stanje 26. 12. 2026.: **dozvola je stigla**, uslovi su u `pravni-pregled.md`. Od verzije 1.0.3 to je jedini zvuk u aplikaciji. Ispod je mail kako je napisan.

**Prima:** developers@quran.com

**Naslov:** Permission to bundle word-by-word audio in a free offline app

**Tekst:**

Assalamu alaikum,

we are preparing SEDEF, a free Android app in Bosnian that teaches the most frequent words of the Quran. The app works fully offline and has no ads. There is only an option for voluntary support through Google Play.

We would like to use your word-by-word recordings (audio.qurancdn.com/wbw) for about 15,000 words. Because the app has no internet access, the recordings would have to be included in the app itself. We have read your Developer Terms and understand that this needs your permission.

1. May we include these recordings in the app, re-encoded to a smaller file size, with credit to Quran Foundation and the reciter?
2. What is the name of the reciter, and do we need a separate permission from them?
3. How would you like the credit to be worded?

If this is not possible, please let us know which alternative you recommend for an offline app.

JazakumAllahu khairan

*(ime i prezime)*

---

## Bilješke za ugradnju (ako dozvola stigne)

- Uslovi: https://api-docs.quran.foundation/legal/developer-terms/ (pročitano 25. 12. 2026.). Bez dozvole nema ugradnje unaprijed; dozvoljeno je samo preuzimanje koje korisnik sam uključi.
- Broj u linku nije uvijek redni broj riječi: od 15.060 riječi kod 3.213 API navodi drugi broj (npr. 50:16:9 → `050_016_010.mp3`). Zato link uzeti iz polja `audio_url` (api.quran.com/api/v4, `words=true`), ne računati ga iz broja riječi. Tekst svih 15.060 riječi se poklapa s našim.
- Prosječan snimak ima oko 54 KB (uzorak od 61), ukupno oko 800 MB, pa treba kodirati u Opus.
- Snimke ne stavljati u git dok dozvola ne stigne.
