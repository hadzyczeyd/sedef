# Bosanski Rowwad: ispravljena mjesta

**Odobreno 8.12.2026. — sve ispravke primijenjene** u `content/bs/build-bs.mjs` (bilješke lektora i ponovljeni kraj ajeta
obrisani, prelomi reda zamijenjeni razmakom). Izvorni fajl `data/sources/bs/rowwad-bs-2.0.4.json` ostaje netaknut.

Izvor: `bosnian_rwwad v2.0.4-csv.1` (QuranEnc.com). Tekst prijevoda u aplikaciji se **ne mijenja** bez tvog odobrenja.
U CSV-u su na nekoliko mjesta ostale bilješke lektora (nisu dio prijevoda), dupli tekst ili prelom reda usred rečenice.
Kolona „u aplikaciji“ kaže da li se taj ajet vidi u nekom primjeru.
Primjeri iz 6:152 i 68:34 (bilješke lektora) zamijenjeni su ajetima 73:13 i 38:50 (`content/bs/swap-bs.mjs`).
Prelom reda (npr. 33:50) aplikacija prikazuje kao običan razmak; riječi se ne mijenjaju.

| Ajet | Šta | u aplikaciji | Sada (dio) | Prijedlog |
|---|---|---|---|---|
| 6:148 | bilješka lektora o zarezima | ne | \n ovo bi nam bile namjerne rečenice i one se generalno odvajaju zarezom ali moramo misliti i voditi računa jesu li u iz | (obrisati bilješku) |
| 6:152 | bilješka lektora o zarezu | ne | \n \n ovdje nije pisan zarez ispred namjerne rečenice (da biste se prisjetili)i to je tačno, ovo samo da razumijete što  | (obrisati bilješku) |
| 68:34 | bilješka lektora („malim slovom…“) | ne | \n malim slovom je pisano i u štampama | (obrisati bilješku) |
| 48:4 | kraj ajeta ponovljen dva puta | ne | \n povećali – a vojske nebesa i Zemlje su Allahove; Allah sve zna i mudar je, | (obrisati bilješku) |
| 3:36 | prelom reda usred rečenice | ne | “Dala\n sam | “Dala sam |
| 7:152 | prelom reda usred rečenice | ne | kuju\n laži. | kuju laži. |
| 7:169 | prelom reda usred rečenice | ne | one\n koji | one koji |
| 14:10 | prelom reda usred rečenice | ne | donesite\n nam | donesite nam |
| 33:50 | prelom reda usred rečenice | da | Vjerovjesnik\n hoće | Vjerovjesnik hoće |
| 34:33 | prelom reda usred rečenice | ne | kako\n su | kako su |
| 60:4 | prelom reda usred rečenice | ne | vas\n se | vas se |
| 60:13 | prelom reda usred rečenice | ne | su\n nevjernici | su nevjernici |
| 71:28 | prelom reda usred rečenice | ne | samo\n propast | samo propast |

Ispravke se primjenjuju pri svakoj izgradnji sadržaja (`node content/bs/build-bs.mjs`); ako se izvor promijeni
pa bilješka više nije tamo gdje je bila, izgradnja stane (STOP) umjesto da odreže pogrešan tekst.
