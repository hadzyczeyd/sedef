# Pravila: bosanska značenja za „Riječ po riječ kroz Kuran“

Pripremaš sadržaj za bosansku aplikaciju za učenje oblika kur'anskih riječi (za mlade, školski nivo). Radiš samo s fajlovima. Sve što pišeš je na **bosanskom (ijekavica, latinica)**.

## Ulaz

`C:\Projekti\Arabic App Bosanski\content\bs\candidates.json` je niz od 1.050 oblika. Ti radiš samo oblike čija je `level` jednaka broju etape iz zadatka (50 oblika). Fajl je velik: čitaj ga u dijelovima (Read s offset/limit) ili Grepom traži `"level": N`.

Svaki oblik ima:
- `key`, `form` (arapski oblik), `freq`;
- `meaning_de`, `pos_de`, `grammar_de`: provjereno njemačko značenje, vrsta riječi i gramatika. To je glavni uzor za smisao;
- `examples[]`, a svaki primjer ima:
  - `id`, `ref` ("sura:ajet"), `start_word`..`end_word` (raspon arapskih riječi u primjeru), `target` (broj ciljne riječi);
  - `ar`: cijeli arapski ajet, riječi numerisane „1:riječ 2:riječ …“;
  - `de_context`, `de_target`: njemački izvod i istaknuti dio (uzor za smisao);
  - `en_target`: engleska QAC glosa ciljne riječi (samo orijentacija);
  - `bs_verse`: **bosanski Rowwad prijevod cijelog ajeta**. To je jedini bosanski tekst iz kojeg smiješ uzimati rečenice.

## Šta praviš za svaki oblik

```json
{ "key": "F0008", "meaning_bs": "zaista, doista", "pos_bs": "čestica", "grammar_bs": "čestica إِنّ",
  "examples": [ { "id": "F0008-E03", "context_bs": "…", "target_bs": "…", "gloss_bs": "…" } ] }
```

- **`meaning_bs`**: kratko značenje **tačno ovog oblika**, najviše oko 40 znakova. Uzmi smisao iz `meaning_de`, a napiši ga prirodnim bosanskim.
  - Stil: „on je učinio, on je postavio“ · „vi znate (množina)“ · „kazna“ · „drugovi, stanovnici“ · „oni su bili nevjernici“.
  - Dva značenja: slična razdvoji sa „, “, a različita sa „; “.
  - Zamjenice spojene s riječi pripadaju obliku: يُدْخِلْهُ = „uvede ga“; نِعْمَتَ = „blagodat (koga/čega)“.
  - Glagol u prošlom vremenu: „on je rekao“ ili „rekao je“, svuda isto. Uzmi „on je …“, kao njemački „er …“.
- **`pos_bs`**: tačno jedno od: imenica, glagol, pridjev, zamjenica, prijedlog, veznik, čestica, prilog, broj, uzvik, vlastito ime. Kad je `pos_de` složeno (npr. „Partikel + Pronomen“), prevedi ga isto tako: „čestica + zamjenica“.
- **`grammar_bs`**: prijevod `grammar_de` istim redom i školskim izrazima. Arapski dijelovi ostaju kakvi jesu.
  - Dozvoljeni izrazi: muški rod, ženski rod, jednina, množina, dvojina, zapovijed, trpno, prošlo vrijeme, sadašnje vrijeme, određeno, neodređeno, korijen.
  - Partizip = „glagolski pridjev“; Ortsangabe/Zeitangabe = „prilog mjesta/vremena“; Bedingungswort = „uslovna riječ“; Fragewort = „upitna riječ“.
  - Padež, kad ga `grammar_de` navodi: Nominativ = „prvi padež“, Genitiv = „drugi padež“, Akkusativ = „četvrti padež“. „mit Artikel al-“ = „određeno (s al-)“.
  - **Nikad** latinski izrazi: maskulinum, feminin, singular, plural, dual, imperativ, pasiv, perfekt, imperfekt, jusiv, genitiv i slično.

## Šta praviš za svaki primjer (isti `id`, isti redoslijed)

- **`context_bs`**: dio `bs_verse` koji odgovara arapskom rasponu `start_word..end_word`.
  - Mora biti **znak po znak jedan neprekinut komad** `bs_verse`: ista slova, interpunkcija, navodnici “ ” „ “ " i ’, zagrade i razmaci.
  - Biraš samo gdje počinje i gdje završava, uvijek na granici riječi. Zarez ili tačka na kraju smiju ostati.
  - Unutra ništa ne mijenjaš, ne izbacuješ i ne preformulišeš. Veliko slovo na početku ne dodaješ.
  - Bosanski prijevod je slobodniji od njemačkog i redoslijed je često drugačiji. Ako se raspon ne može čisto izdvojiti, uzmi najmanji neprekinuti komad koji sadrži cijeli smisao raspona. Ako ni to ne ide, uzmi cijeli `bs_verse`.
- **`target_bs`**: riječ(i) iz `context_bs` koje prevode ciljnu arapsku riječ (`target`).
  - Cijele riječi, tačno prepisane, bez interpunkcije na rubovima.
  - Ako je značenje razdvojeno, dijelovi idu redom kako stoje u `context_bs`, spojeni s " … " (razmak, znak …, razmak).
  - **Ako bosanski prijevod tu riječ ne prevodi posebno** (npr. إِنَّ često nema svoju riječ), stavi `""`. Ne pogađaj i ne uzimaj susjednu riječ.
- **`occ`** (samo kad treba): ako se `target_bs` (njegov prvi dio) u `context_bs` javlja više puta, a misli se na kasnije pojavljivanje, dodaj `"occ": 2` (ili 3 …). Aplikacija tada ističe to pojavljivanje. Ne proširuj `target_bs` susjednim riječima samo da bi bio jedinstven.
- **`gloss_bs`**: kratko značenje ciljne riječi **u tom ajetu** (1–4 riječi), npr. „zaista“, „Gospodar“, „oni su rekli“. Prikazuje se ispod arapske riječi, pa mora biti tačno i kad je `target_bs` prazan.

## Izlaz

Upiši **jedan JSON fajl** `C:\Projekti\Arabic App Bosanski\content\bs\authored\etapa-NN.json` (NN = broj etape s dvije cifre). Sadržaj je niz od 50 objekata gore opisanog oblika, istim redom kao u `candidates.json`. Bez komentara i bez ičega van JSON-a.

Pazi da JSON bude ispravan, posebno kod navodnika iz `bs_verse`: znak " unutar stringa mora biti `\"`. Prije završetka pokreni provjeru iz `C:\Projekti\Arabic App Bosanski`: `node content/bs/check.mjs NN`. Ispravljaj dok ne bude **0 grešaka** (STOP). Upozorenja („pazi“) pregledaj i ispravi ako imaju smisla.

Ne mijenjaj nijedan drugi fajl. Na kraju kratko javi: koliko oblika i primjera, koliko primjera ima prazan `target_bs`, koliko ih koristi cijeli ajet, i mjesta u kojima nisi siguran (key/id i zašto).
