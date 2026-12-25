# Pravila za bosanska značenja – „MERDŽAN“

Vrijede za svaku izmjenu u `content/bs/authored/etapa-NN.json` (21 fajl, po 50 oblika). Bosanski, ijekavica, latinica, školski nivo.
Poslije izmjene: `node content/bs/build-bs.mjs`.

```json
{ "key": "F0008", "meaning_bs": "zaista, doista", "pos_bs": "čestica", "grammar_bs": "čestica إِنّ",
  "examples": [ { "id": "F0008-E03", "context_bs": "…", "target_bs": "…", "gloss_bs": "…" } ] }
```

## Oblik riječi

- **`meaning_bs`**: kratko značenje tačno ovog oblika, najviše oko 40 znakova.
  - Slična značenja razdvaja „, “, a različita „; “.
  - Zamjenice spojene s riječi pripadaju obliku: يُدْخِلْهُ = „uvede ga“.
  - Prošlo vrijeme uvijek „on je …“.
- **`pos_bs`**: imenica, glagol, pridjev, zamjenica, prijedlog, veznik, čestica, prilog, broj, uzvik ili vlastito ime; složeno npr. „čestica + zamjenica“.
- **`grammar_bs`**: školski izrazi – muški/ženski rod, jednina, množina, dvojina, zapovijed, trpno, prošlo vrijeme, sadašnje/buduće vrijeme, određeno, neodređeno, prvi/drugi/četvrti padež.
  - Bez latinskih izraza (imperativ, pasiv, perfekt, genitiv …).

## Primjer

- **`context_bs`**: neprekinut dio Rowwad prijevoda tog ajeta, **znak po znak**. Unutra se ništa ne mijenja.
- **`target_bs`**: riječi iz `context_bs` koje prevode ciljnu riječ. Razdvojeni dijelovi se spajaju s „ … “. Ako prijevod tu riječ ne prevodi posebno, ostaje `""`.
- **`occ`**: samo kad se misli na drugo ili kasnije pojavljivanje iste riječi (npr. `2`).
- **`gloss_bs`**: značenje ciljne riječi u tom ajetu (1–4 riječi). Prikazuje se ispod arapske riječi.
