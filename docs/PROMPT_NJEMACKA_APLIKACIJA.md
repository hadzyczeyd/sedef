# Mega prompt: njemačka verzija aplikacije „Handhold Darajah“

> Kopiraj sve ispod linije u novi Claude Code projekat (novi folder, npr. `C:\darajah-de`).
> Prompt je napisan tako da nova aplikacija bude **ista kao engleska** (`C:\arabic app`), samo na njemačkom.

---

## 0. Ko sam i kako radimo

- Pišem na bosanskom; odgovaraj mi na bosanskom. **Aplikacija je u potpunosti na njemačkom** (sučelje, značenja, rečenice, prijevod).
- Imaš opću dozvolu za instalacije (Node paketi, alati) i za preuzimanje podataka za projekat.
- **Commituj lokalno nakon svakog radnog koraka, nikad ne pushaj.** Commit poruke završi s `Co-Authored-By: Claude …`.
- **Ne pravi APK (EAS build) dok ti izričito ne kažem da želim testirati.** Do tada samo commit.
- Mašina: Windows 11, PowerShell 5.1. Python je samo Store-stub (ne radi) — koristi Node. `npx`/`npm` pozivaj kao `npx.cmd`/`npm.cmd` (izvršavanje .ps1 je blokirano). Git je MinGit u `%LOCALAPPDATA%\Programs\MinGit\cmd`.
- Telefon je Android. Imam Expo nalog `h.zejdd` (prijava na laptopu ide preko browsera: `npx.cmd eas-cli@latest login`). Za mene ne pravi naloge.

## 1. Cilj

Napravi **samostalnu njemačku aplikaciju** za učenje kur'anskih riječi iz konteksta, u stilu Duolinga.
Mora imati **sve što ima engleska aplikacija u `C:\arabic app`** — isti izgled, iste funkcije, isti zvuk, istu brzinu i sigurnost — ali:

- sučelje je na njemačkom,
- sadržaj dolazi iz mog njemačkog paketa **QAC-Wortformen (G01–G20)**,
- prijevod cijelog ajeta je **Rowwad Translation Center** (QuranEnc.com, `german_rwwad` v1.0.16-csv.1), **bez ikakvih izmjena teksta**.

### Polazište (najbrži i najsigurniji put)

1. **Kopiraj** cijeli projekat `C:\arabic app` u novi folder (bez `node_modules`, `.expo`, `content/cache`, `.git`). **Original ne mijenjaj.**
2. Napravi novi git repo u novom folderu, prvi commit = kopija.
3. Pročitaj `C:\arabic app\README.md`, `docs/ARHITEKTURA.md` i kod u `app/src` i `content/` da razumiješ sve prije izmjena.
4. U `app/`: `npm.cmd install`; u `content/`: `npm.cmd install`.

## 2. Odluke koje vrijede (ne pitaj ponovo)

- **Nastavni model:** lekcija = jedan **oblik riječi** (QAC Forms/Formen), redom po učestalosti (975 oblika, učestalost ≥ 10, pokrivaju 63,9 % riječi Kur'ana). Uz oblik se prikazuju ajeti u kojima se javlja.
- **Redoslijed primjera:** El-Fatiha, zatim sure **od 114 unazad prema 2** (`surahRank = s===1 ? 0 : 115-s`).
- **20 nivoa** = grupe G01–G20 (po 50 oblika, G20 ima 25). Svaki nivo je podijeljen na **dionice od 10 oblika**, a iza svake dionice dolazi **kamp (međukorak)**: kratko ponavljanje tih 10 riječi; tek poslije kampa se otvara sljedeća dionica. Ukupno 98 kampova.
- Ciljna grupa: mladi (Duolingo stil), ali dovoljno jednostavno i za starije.
- **Niz dana (streak) je blag:** samo pohvale, bez kazni; jedan propušten dan se uvijek oprašta; štitovi čuvaju više dana.
- **Bez animacije pri otvaranju lekcije.**
- Tema: ledena (plavo-bijela), boja nivoa se mijenja s visinom (šuma → alpe → snijeg → glečer), vrh na 8.848 m.
- Aplikacija ne nudi tefsir; prikazuje originalni tekst, objavljeni prijevod i značenje riječi u ajetu.
- Ime: privremeno **„Handhold Darajah“** s njemačkim podnaslovom; pitaj me za konačno ime prije prvog builda. Android package: `app.handholddarajah.de` (drugačiji od engleske, da se obje mogu instalirati).

## 3. Sadržaj (njemački paket)

Paket je u `C:\arabic app\data\sources\de\` (kopija mog zip-a `C:\Users\test1\Downloads\QAC_Formen_DE_G01-G20.zip`). Kopiraj ga u novi projekat u `data/sources/de/` (folder `data/sources` ne ide u git).

- `QAC_Formen_GXX_rrrr-rrrr.json` — ključevi `FORMS`, `EXAMPLES`, `RELATED_FORMS`, `QA_LOG`.
- `FORMS[]`: `form_id` (npr. `QAC-F0001`), `rank`, `form_ar`, `frequency`, `category`, `pos_de`, `grammar_de`, `meaning_de`, `lemma_meaning_de`, …
- `EXAMPLES[]`: `example_id`, `form_id`, `surah`, `ayah`, `target_word_position`, `start_word`, `end_word` (QAC numeracija riječi), `whole_ayah`, `arabic_text`, `context_de`, `target_de` (uvijek tačan dio `context_de`), `de_basis`, `ayah_de_rwwad` (cijeli ajet, nepromijenjen), `ayah_de_rwwad_footnotes`.
- `de_basis` ima tri vrijednosti: „Rowwad – ganzer Vers (wörtlich)“ (1815), „Rowwad – wörtlicher Auszug“ (1157), „nach Rowwad formuliert (Arbeitsübersetzung)“ (36). Za ovih 36 prikaži malu napomenu **„Arbeitsübersetzung nach Rowwad“**, a cijeli Rowwad ajet uvijek ispod.
- Oblici, rangovi, ajeti, pozicije riječi i arapski tekst su **identični** engleskom paketu (provjereno: 975 oblika, 3008 primjera, 0 razlika).

### Pipeline (`content/build.mjs`)

Engleski `content/build.mjs` čita `data/sources/en_forms/`. U njemačkoj verziji:
- čitaj `data/sources/de/` umjesto `en_forms`;
- `text/de.json` (umjesto `en.json`): `forms[key] = { meaning: meaning_de, short: prvi dio prije „;“, pos: pos_de, grammar: grammar_de }`, `ex[id] = [context_de, target_de, arbeits ? 1 : 0]`, `verses[ref] = ayah_de_rwwad` (tačno kako jeste), `levels[i] = { name, subtitle: "Wörter a–b nach Häufigkeit" }`;
- nazivi 20 nivoa (već su u `content/quran.mjs`, `LEVEL_NAMES.de`): Vorgebirge, Waldpfad, Erster Anstieg, Aussichtspunkt, Steinbrücke, Berghütte, Gratweg, Almwiese, Adlerhorst, Basislager, Schneegrenze, Gefrorener See, Eiswand, Hochlager, Windiger Pass, Wolkengrenze, Gletscher, Dünne Luft, Letzte Seillänge, Großer Gipfel;
- Saheeh International (engleski CSV) se u njemačkoj verziji **ne koristi**;
- arapske riječi i pozicije i dalje iz Tanzila + QAC 0.4 (`content/quran.mjs`, funkcija `ayahWords`); kad Tanzil i QAC različito dijele ajet, uzmi `arabic_text` iz paketa ako se broj riječi slaže;
- **glose riječi:** njemački ima značenje samo za ciljnu riječ (`target_de`). Ostale riječi ajeta se mogu tapnuti (čuje se izgovor), ali bez glose — nikad ne miješaj engleske glose u njemačko sučelje.
- U `app/src/content/index.ts` promijeni `require('./text/en.json')` u `./text/de.json`, `Lang` u `'de'`, a `Fragment.tsx` neka za cijeli ajet piše „Ganzer Vers · Rowwad“ (a kad je primjer cijeli ajet: samo „Rowwad (QuranEnc.com)“). Ako `ex[...][2] === 1`, prikaži napomenu „Arbeitsübersetzung nach Rowwad“.

### Zvuk — kopiraj, ne pravi ponovo

Primjeri su identični engleskim, pa je i zvuk isti: kopiraj `app/assets/audio/v/*.webm` i `app/src/content/wordAudio.ts` iz `C:\arabic app`. Izvor: HF `zaibihassan/Quranic-Word-By-Word-Audio-Data`, stil „muallim“ (Apache 2.0) — **jedan izvor za sve** (riječi i ajete; ajet = isti snimci riječi spojeni u jedan fajl po dijelu ajeta, Opus/WebM 16 kbps, s offsetima riječi). Ako ikad treba ponovo: `node content/audio.mjs` (poštuje HF ograničenje 3000 zahtjeva/5 min preko headera `RateLimit …;t=`).

## 4. Sve što aplikacija mora imati (kao engleska)

- **Ekran za učitavanje** (logo se podigne, tri tačke „penju“), sistemski splash, ikonica (ledena planina, šareni hvatovi, zastava; `content/icon.mjs`).
- **Dobrodošlica** pri prvom otvaranju + pravljenje profila (ime, avatar, boja). **Lokalni profili** (više na istom telefonu), uređivanje, prebacivanje, brisanje uz potvrdu.
- **Početna staza:** gornja traka (avatar → profil, niz dana, dragulji → prodavnica, štitovi, krug dnevnog cilja), kartica „DU BIST HIER · STUFE n“ s napretkom i dugmetom, 20 ilustrovanih nivoa s parallax planinama (prednji plan s drvećem **miruje**), vijugava staza s čvorovima riječi i **kampova** (vatra, zlatni), „START“ iznad trenutnog čvora (pauzira se kad staza nije vidljiva), virtualizovana lista (`FlatList` + `getItemLayout`).
- **Lekcija:** 0) nova riječ (veliki arapski oblik, izgovor, „kommt n-mal im Quran vor“, vrsta riječi) → 1) riječ u ajetima (tap na označenu riječ otkriva značenje; prijevod rečenice sakriva cilj dok se riječ ne tapne; dugme ▶ uči ajet riječ po riječ uz isticanje riječi koja se čuje) → 2) vježbe (pronađi u novom ajetu, značenje, dopuni ajet, spoji parove; najviše 4) → 3) kraj (XP, dragulji, zvjezdice, dnevni cilj, nove značke, značenje oblika + gramatika, značenje u svakom ajetu, „Nächstes Wort“ ili „Weiter zum Lager“).
- **Kamp** (`/kamp/[id]`): ponavljanje 10 riječi dionice (spoji parove + do 8 pitanja), XP i dragulji, otključava sljedeću dionicu.
- **Ponavljanje** (SRS po obliku; razmaci 1, 3, 7, 14, 30, 60, 120 dana; prepoznavanje u novom ajetu vrijedi više).
- **Profil:** rang (8 rangova po XP-u), brojke, XP ove sedmice (grafikon s linijom cilja), kalendar niza (5 sedmica, plamen/štit), značke (19), linkovi „Meine Wörter“, „Laden“.
- **Prodavnica:** dragulji se samo zarađuju (lekcija +2, 3 zvjezdice +1, kamp +3, dnevni cilj +3, ponavljanje +2, značke +5…+100); perkovi: Serienschild (15, max 2, troši se sam), Doppelte XP (20, sljedeće 3 lekcije).
- **Postavke:** veličina teksta (3), dnevni cilj (20/30/50/80 XP), izvori na njemačkom, napomena o tefsiru.
- **„Meine Wörter“:** riječi po stanju (wiederholen / noch am Lernen / gut bekannt) i napredak po nivoima.

## 5. Brzina i veličina (obavezno zadržati)

- Jedan globalni audio plejer (`createAudioPlayer`), napravljen dok traje ekran za učitavanje; **bez** `preload()` i bez novih plejera pri otvaranju lekcije (svaki pravi Android dekoder na glavnoj niti → spor prelaz). Fajlovi lekcije se pripremaju **poslije** prelaza (~380 ms).
- Napredak se upisuje **jednom na kraju** lekcije/kampa/ponavljanja (ne po odgovoru).
- `lib/nav.ts`: `go/goReplace/goBack` sa zaštitom od duplog dodira (700 ms) i `requestAnimationFrame`.
- Prelaz `fade`; Intl formateri hoistovani; progress bar animira `translateX`; Reanimated `.get()/.set()`; bez `{string && …}`; `boxShadow` + `borderCurve`.
- Fontovi ugrađeni pri buildu (expo-font plugin, Android); `useFonts` samo u Expo Go/webu.
- `expo-build-properties`: samo `arm64-v8a`, R8 minify, shrink resources, PNG crunch → APK ~87 MB (zvuk ~43 MB).

## 6. Sigurnost (obavezno zadržati)

- Potpuno offline: blokirane dozvole `INTERNET`, `ACCESS_NETWORK_STATE`, `SYSTEM_ALERT_WINDOW`, `RECORD_AUDIO`, `READ/WRITE_EXTERNAL_STORAGE`; `allowBackup: false`; `usesCleartextTraffic: false`.
- `src/app/+native-intent.tsx`: svaki vanjski link vodi na `/`.
- Oštećen zapis profila ne smije srušiti aplikaciju (validacija pri učitavanju).
- U kodu i git historiji nema ključeva/lozinki; tunel za Expo Go ugasi kad se ne testira.
- Projektni skillovi (kopiraj `.claude/skills` iz engleske): `vercel-react-native-skills`, `react-native-design`, `security-review`, `security-checklist` — primjenjuj ih.

## 7. Njemačko sučelje — gotov rječnik

Engleski projekat sve tekstove sučelja propušta kroz `tr()` (`app/src/lib/i18n.ts`, ključ = engleski tekst, `{n}` se popunjava). U njemačkoj verziji napravi `app/src/lib/i18n.de.ts` s rječnikom ispod i u `tr()` vrati `DE[s] ?? s`. Zatim pokreni skriptu koja izvuče sve `tr('…')`/`tn(…)` ključeve iz `app/src` i **provjeri da nijedan ne nedostaje** (ništa engleski ne smije ostati na ekranu). Promijeni i `Intl` formatere na `'de'`.

```ts
export const DE: Record<string, string> = {
  // lekcija
  'New word': 'Neues Wort', 'The word in verses': 'Das Wort in Versen', 'Practice': 'Üben', 'Done': 'Fertig',
  '#{n} by frequency': '#{n} nach Häufigkeit', 'Appears {n} times in the Qur’an': 'Kommt {n}-mal im Quran vor',
  'Look at this word in a verse and discover its meaning from the context.': 'Sieh dir dieses Wort in einem Vers an und entdecke seine Bedeutung aus dem Zusammenhang.',
  'Look at this word in {n} verses and discover its meaning from the context.': 'Sieh dir dieses Wort in {n} Versen an und entdecke seine Bedeutung aus dem Zusammenhang.',
  'See it in verses': 'In Versen ansehen', 'Listen to the word': 'Wort anhören', 'Listen to {w}': '{w} anhören',
  'Tap the marked word in each verse to see what it means there. You can tap the other words too.': 'Tippe in jedem Vers auf das markierte Wort, um zu sehen, was es dort bedeutet. Du kannst auch die anderen Wörter antippen.',
  'Tap the marked word in the verse to see what it means there. You can tap the other words too.': 'Tippe im Vers auf das markierte Wort, um zu sehen, was es dort bedeutet. Du kannst auch die anderen Wörter antippen.',
  'Tap the word in each verse': 'Tippe das Wort in jedem Vers an', 'Here: “{g}”': 'Hier: „{g}“',
  'part of the verse': 'Teil des Verses', 'Listen word by word': 'Wort für Wort anhören', 'Stop': 'Stopp',
  'Close lesson': 'Lektion schließen', 'Close': 'Schließen', 'Lesson not found.': 'Lektion nicht gefunden.',
  'Level {n} conquered!': 'Stufe {n} bezwungen!', 'New word learned!': 'Neues Wort gelernt!',
  'You climbed to “{name}” — {alt}. The next stage awaits!': 'Du bist bis „{name}“ geklettert – {alt}. Die nächste Etappe wartet!',
  'GEMS': 'EDELSTEINE', 'STARS': 'STERNE', 'Daily goal reached — beautiful consistency!': 'Tagesziel erreicht – schön beständig!',
  'New badge: {name}': 'Neues Abzeichen: {name}', '+{n} gems': '+{n} Edelsteine', 'Meaning in these verses': 'Bedeutung in diesen Versen',
  'This word comes back tomorrow in review, then less and less often as you get to know it.': 'Dieses Wort kommt morgen in der Wiederholung zurück, dann immer seltener, je besser du es kennst.',
  'Next word': 'Nächstes Wort', 'On to the camp': 'Weiter zum Lager', 'Back to the path': 'Zurück zum Pfad',
  // vježbe
  'Correct!': 'Richtig!', 'Excellent!': 'Ausgezeichnet!', 'Well done!': 'Gut gemacht!', 'Great job!': 'Super!', 'Nice!': 'Schön!', 'Brilliant!': 'Großartig!',
  'Not quite — no worries.': 'Nicht ganz – kein Problem.', 'Continue': 'Weiter',
  'What does the highlighted word mean in this verse?': 'Was bedeutet das markierte Wort in diesem Vers?',
  'Tap the word that means': 'Tippe auf das Wort, das bedeutet:', 'Listen and tap the word you hear.': 'Hör zu und tippe auf das Wort, das du hörst.',
  'Find this word in a new verse:': 'Finde dieses Wort in einem neuen Vers:', 'Listen again': 'Nochmal anhören',
  'Here it means: “{a}”.': 'Hier bedeutet es: „{a}“.', 'The correct word is marked in green (“{g}”).': 'Das richtige Wort ist grün markiert („{g}“).',
  'The correct word is marked in green.': 'Das richtige Wort ist grün markiert.', 'Match each word with its meaning': 'Ordne jedem Wort seine Bedeutung zu',
  'All pairs matched. The words that tripped you up will come back in review.': 'Alle Paare zugeordnet. Die Wörter, bei denen du gestolpert bist, kommen in der Wiederholung zurück.',
  'Which word is missing?': 'Welches Wort fehlt?', 'Missing word:': 'Fehlendes Wort:', 'The correct word is {w}.': 'Das richtige Wort ist {w}.',
  // ponavljanje i kamp
  'Review': 'Wiederholung', 'Review complete!': 'Wiederholung geschafft!', 'All caught up': 'Alles erledigt',
  'Correct: {ok} of {total}. You earned +{xp} XP and +{gems} gems.': 'Richtig: {ok} von {total}. Du hast +{xp} XP und +{gems} Edelsteine verdient.',
  'No words to review right now. Come back tomorrow.': 'Gerade gibt es nichts zu wiederholen. Komm morgen wieder.',
  'A word you know — in another verse.': 'Ein Wort, das du kennst – in einem anderen Vers.',
  'Camp {n}': 'Lager {n}', 'Camp reached!': 'Lager erreicht!',
  // početna
  'Open profile': 'Profil öffnen', '{n} day streak': '{n} Tage in Folge', '{n} gems, open shop': '{n} Edelsteine, Laden öffnen',
  '{n} streak shields': '{n} Serienschilde', 'Today {a} of {b} XP': 'Heute {a} von {b} XP', 'Review words ({n})': 'Wörter wiederholen ({n})',
  'YOU ARE HERE · LEVEL {n}': 'DU BIST HIER · STUFE {n}', '{a} of {b} words in this level': '{a} von {b} Wörtern in dieser Stufe',
  'Continue learning': 'Weiterlernen', 'Start learning': 'Lernen beginnen', 'START': 'START', 'Summit': 'Gipfel',
  'The {n} most frequent words of the Qur’an': 'Die {n} häufigsten Wörter des Quran', 'Level {n}': 'Stufe {n}',
  'completed': 'abgeschlossen', 'next': 'als Nächstes', 'locked': 'gesperrt',
  'Forest': 'Wald', 'Alpine': 'Alpin', 'Snow': 'Schnee', 'Glacier': 'Gletscher',
  // profil
  'Profile': 'Profil', 'Climbing since {d}': 'Am Aufstieg seit {d}', 'Rank {n}': 'Rang {n}', 'Edit or switch profile': 'Profil bearbeiten oder wechseln',
  '{n} XP to {r}': 'noch {n} XP bis {r}', 'Highest rank reached — masha’Allah!': 'Höchster Rang erreicht – mā schā’ Allāh!',
  'words learned': 'gelernte Wörter', 'lessons': 'Lektionen', 'day streak': 'Tage in Folge', 'total XP': 'XP gesamt', 'gems': 'Edelsteine', 'stars': 'Sterne',
  'This week': 'Diese Woche', '{n} XP · goal {g}/day': '{n} XP · Ziel {g}/Tag', 'S M T W T F S': 'S M D M D F S', 'M T W T F S S': 'M D M D F S S',
  'Streak calendar': 'Serienkalender', '{n} shield ready': '{n} Schild bereit', '{n} shields ready': '{n} Schilde bereit', 'No shields': 'Keine Schilde',
  'One missed day never breaks your streak. Shields protect more.': 'Ein verpasster Tag unterbricht deine Serie nie. Schilde schützen noch mehr.',
  'Badges': 'Abzeichen', 'earned': 'erhalten', 'not yet': 'noch nicht', 'My words': 'Meine Wörter', 'Shop': 'Laden', 'Settings': 'Einstellungen',
  'Trailhead': 'Am Einstieg', 'Hiker': 'Wanderer', 'Scrambler': 'Kraxler', 'Climber': 'Kletterer', 'Mountaineer': 'Bergsteiger',
  'Alpinist': 'Alpinist', 'Summiteer': 'Gipfelstürmer', 'Guide of the Peaks': 'Bergführer',
  // značke
  'First step': 'Erster Schritt', 'Finish your first lesson': 'Schließe deine erste Lektion ab',
  '10 words': '10 Wörter', 'Learn 10 words': 'Lerne 10 Wörter', '50 words': '50 Wörter', 'Learn 50 words': 'Lerne 50 Wörter',
  '100 words': '100 Wörter', 'Learn 100 words': 'Lerne 100 Wörter', '250 words': '250 Wörter', 'Learn 250 words': 'Lerne 250 Wörter',
  '500 words': '500 Wörter', 'Learn 500 words': 'Lerne 500 Wörter', 'Every word': 'Jedes Wort', 'Learn all {n} words': 'Lerne alle {n} Wörter',
  'Warming up': 'Warmlaufen', '3-day streak': '3 Tage in Folge', 'One week': 'Eine Woche', '7-day streak': '7 Tage in Folge',
  'One month': 'Ein Monat', '30-day streak': '30 Tage in Folge', '100 days': '100 Tage', '100-day streak': '100 Tage in Folge',
  'Sharp eye': 'Scharfes Auge', '3 stars in 10 lessons': '3 Sterne in 10 Lektionen',
  'Context reader': 'Kontextleser', 'Recognize 25 words in a new verse': 'Erkenne 25 Wörter in einem neuen Vers',
  'Steady climber': 'Beständiger Kletterer', 'Finish 10 reviews': 'Schließe 10 Wiederholungen ab',
  'First camp': 'Erstes Lager', 'Complete level 1': 'Schließe Stufe 1 ab', 'Base camp': 'Basislager', 'Complete 5 levels': 'Schließe 5 Stufen ab',
  'High camp': 'Hochlager', 'Complete 10 levels': 'Schließe 10 Stufen ab', 'Camp fire': 'Lagerfeuer', 'Finish 10 camps': 'Schließe 10 Lager ab',
  'Complete all {n} levels': 'Schließe alle {n} Stufen ab', // ('Summit' je već gore)
  // prodavnica
  'Gems are earned by learning — never bought. Spend them on perks that help you keep climbing.': 'Edelsteine verdienst du durch Lernen – sie werden nie gekauft. Setze sie für Vorteile ein, die dir beim Weiterklettern helfen.',
  'Streak shield': 'Serienschild', 'Keeps your streak safe on days you can’t study. Used automatically. You can hold 2.': 'Schützt deine Serie an Tagen, an denen du nicht lernen kannst. Wird automatisch eingesetzt. Du kannst 2 besitzen.',
  'Double XP': 'Doppelte XP', 'Your next 3 lessons give double XP.': 'Deine nächsten 3 Lektionen bringen doppelte XP.',
  'You have {a} / {b}': 'Du hast {a} / {b}', '{n} boosted lesson left': 'noch {n} verstärkte Lektion', '{n} boosted lessons left': 'noch {n} verstärkte Lektionen',
  'Not active': 'Nicht aktiv', 'Full': 'Voll', '{p} added!': '{p} hinzugefügt!', 'Not enough gems yet.': 'Noch nicht genug Edelsteine.',
  'How to earn gems': 'So verdienst du Edelsteine', 'Finish a lesson': 'Lektion abschließen', '3 stars in a lesson': '3 Sterne in einer Lektion',
  'Finish a camp': 'Lager abschließen', 'Reach your daily goal': 'Tagesziel erreichen', 'Finish a review': 'Wiederholung abschließen', 'Earn a badge': 'Abzeichen erhalten',
  // profili, dobrodošlica, postavke
  'Profiles': 'Profile', 'Profiles are saved on this phone. Everyone in the family can climb with their own.': 'Profile werden auf diesem Telefon gespeichert. Jeder in der Familie kann mit seinem eigenen klettern.',
  'On this phone': 'Auf diesem Telefon', '{name}, current profile': '{name}, aktuelles Profil', 'Switch to {name}': 'Zu {name} wechseln', 'You': 'Du',
  'Edit my profile': 'Mein Profil bearbeiten', 'Add a profile': 'Profil hinzufügen', 'Delete this profile': 'Dieses Profil löschen',
  'Delete profile': 'Profil löschen', 'Delete': 'Löschen', 'Cancel': 'Abbrechen', 'Save': 'Speichern', 'Back': 'Zurück',
  'Delete “{name}” and all of its progress on this phone? This cannot be undone.': '„{name}“ und den gesamten Fortschritt auf diesem Telefon löschen? Das kann nicht rückgängig gemacht werden.',
  'Edit profile': 'Profil bearbeiten', 'New profile': 'Neues Profil', 'Each profile has its own words, streak, XP and badges.': 'Jedes Profil hat eigene Wörter, Serie, XP und Abzeichen.',
  'Create profile': 'Profil erstellen', 'Your name': 'Dein Name', 'e.g. Amina': 'z. B. Amina', 'Avatar': 'Avatar', 'Colour': 'Farbe',
  'Type a name to continue.': 'Gib einen Namen ein, um fortzufahren.',
  'Welcome to Handhold Darajah': 'Willkommen bei Handhold Darajah',
  'Learn the most frequent words of the Qur’an, one word per lesson.': 'Lerne die häufigsten Wörter des Quran – ein Wort pro Lektion.',
  'See each word in real verses and discover its meaning from context.': 'Sieh jedes Wort in echten Versen und entdecke seine Bedeutung aus dem Zusammenhang.',
  'Climb the mountain: 20 levels with camps along the way, up to the summit.': 'Erklimm den Berg: 20 Stufen mit Lagern unterwegs, bis zum Gipfel.',
  'Create your climber': 'Erstelle deinen Kletterer', 'Start climbing': 'Aufstieg beginnen',
  'Your profile and progress are saved on this phone. Several people can each have their own profile.': 'Dein Profil und dein Fortschritt werden auf diesem Telefon gespeichert. Mehrere Personen können jeweils ein eigenes Profil haben.',
  'Understand the words of the Qur’an, one step at a time': 'Die Wörter des Quran verstehen – Schritt für Schritt',
  'Text size': 'Textgröße', 'Text size {s}': 'Textgröße {s}', 'Medium': 'Mittel', 'Large': 'Groß', 'Largest': 'Am größten',
  'Daily goal': 'Tagesziel', 'Daily goal {n} XP': 'Tagesziel {n} XP', 'XP / day': 'XP / Tag',
  'About {n} lessons a day. No penalty if you miss it.': 'Etwa {n} Lektionen am Tag. Keine Strafe, wenn du es nicht schaffst.',
  'Sources': 'Quellen',
  'This app does not offer interpretation (tafsir). It shows the original text, a published translation and the meaning of each word in its verse.': 'Diese App bietet keine Auslegung (Tafsir). Sie zeigt den Originaltext, eine veröffentlichte Übersetzung der Bedeutungen und die Bedeutung jedes Wortes in seinem Vers.',
  // „Meine Wörter“
  'recognized in a new verse': 'in neuem Vers erkannt', 'words': 'Wörter', 'Levels': 'Stufen',
  'Finish your first lesson and your words will appear here.': 'Schließe deine erste Lektion ab, dann erscheinen hier deine Wörter.',
  'Needs review': 'Wiederholen', 'Still learning': 'Noch am Lernen', 'Know well': 'Gut bekannt',
};
```

**Citat na ekranu dobrodošlice** (umjesto engleskog) — doslovni izvod iz Rowwada za 58:11 (ne prepričavaj):
„Allah erhebt diejenigen unter euch, die glauben, und diejenigen, denen das Wissen gegeben worden ist, um Rangstufen.“ (58:11)

**Izvori u postavkama (njemački):**
- Arabischer Text: Tanzil Project (tanzil.net), Uthmani-Schrift, CC BY-ND 3.0
- Wortformen und Wortfolge: Quranic Arabic Corpus von Kais Dukes (corpus.quran.com), GNU GPL
- Wortliste, Bedeutungen und Beispielsätze: QAC-Wortformen, deutsche Ausgabe (G01–G20)
- Übersetzung der Bedeutungen: Rowwad Translation Center, QuranEnc.com (german_rwwad v1.0.16-csv.1), unverändert
- Alle Aufnahmen (Wörter und Verse, eine Stimme): „muallim“-Lehrrezitation, zaibihassan/Quranic-Word-By-Word-Audio-Data auf Hugging Face (Apache 2.0)

## 8. Zamke koje smo već prošli (ne ponavljaj ih)

- **PowerShell:** `@{}` i `ConvertFrom-Json` ne razlikuju velika/mala slova (Buckwalter ih razlikuje). Relativne putanje u `[IO.File]` koriste CurrentDirectory procesa (jednom je tako prepisan README). Stringovi s „ “ i ` se lome. `Set-Content -Encoding utf8` u PS 5.1 dodaje BOM. **Nikad** ne radi masovne zamjene preko PowerShell hashtable-a s ugniježđenim nizovima (spljošti ih i uništi fajl) — koristi Edit alat ili Node skriptu koja provjerava da svaka zamjena postoji tačno jednom (i pazi na CRLF fajlove).
- **Metro:** 12.000 zasebnih `require()` audio fajlova ruši Metro (OOM) → jedan fajl po dijelu ajeta. Web dev server treba `NODE_OPTIONS=--max-old-space-size=8192` (u `.claude/launch.json`). „Unknown module“ 500 → restart s `--clear`.
- **HF:** 3000 zahtjeva / 5 min; čekaj koliko kaže header.
- **Tanzil:** bismilla u 1. ajetu svake sure osim 1 i 9 — ukloni je po broju riječi (QAC+4); samostalni znakovi pauze nisu riječi. Hamza na tatwilu (ـَٔ vs ء) je samo pravopis.
- **Telefon se gasio** kad se crtaju stotine SVG/animiranih elemenata → virtualizovana lista. Reanimated `entering` na SSR web rutama zna zapeti; kad je Browser pane skriven, rAF/animacije na webu stoje (to nije bug).
- **Spori dodiri:** uzrok su bili plejeri po ekranu, upis napretka po odgovoru i `preload()` pri otvaranju lekcije — sve riješeno, ne vraćaj.
- Ne dodaji Saheeh ni engleske glose u njemačku verziju.

## 9. Gotovo je kad

- `npx.cmd tsc --noEmit` i `npx.cmd eslint src` su čisti; nijedan engleski tekst ne ostaje na ekranu (skripta za provjeru ključeva).
- U pregledniku (Browser pane, `npm run web`) prođeš: dobrodošlica → profil → staza → lekcija do kraja → kamp → profil → prodavnica → postavke, bez grešaka u konzoli; zvuk riječi i ajeta radi.
- `app.json`: novo ime, `slug`, `package: app.handholddarajah.de`, `versionCode: 1`, sve sigurnosne i build postavke iz engleske verzije; novi EAS projekat (`npx.cmd eas-cli@latest init`) — **build tek kad ja kažem**.
- README i `docs/ARHITEKTURA.md` opisuju njemačku verziju; commit.
