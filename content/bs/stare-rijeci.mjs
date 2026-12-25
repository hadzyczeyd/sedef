// Stare bosanske riječi na odmorištima: 84 poruke (jedna po odmorištu, redom kojim idu u ruta.csv).
// PRIJEDLOG, čeka pregled korisnika; u aplikaciju još nije ugrađeno.
// Pokretanje (iz korijena projekta):  node content/bs/stare-rijeci.mjs  → docs/bs/stare-rijeci-prijedlog.md
// '+' na početku = novi prijedlog za prazno mjesto (4. verzija), čeka potvrdu; prazna riječ = samo poslovica, bez objašnjenja riječi.
// Četvrto polje = izvor poslovice (Ljubušak: „Narodno blago“, archive.org/details/narodnoblagosaku00kape).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const VRSTE = ['Konak', 'Han', 'Musafirhana']; // naizmjenično

export const RIJECI = [
  ['Mekteb', 'mjesto učenja, škola', 'U mektebu se uči harf po harf, a ovdje riječ po riječ.'],
  ['Selam', 'pozdrav', 'Es-Selamu alejkum ve rahmetullahi ve berekatuhu!'],
  ['', '', 'Ko uči znaće, ko štedi imaće.', 'Wikicitat, Bosanske poslovice'],
  ['+', '', 'Strpljenje je gorko, al’ mu je plod sladak.', 'Wikicitat, Bosanske poslovice'],
  ['Zahmetli', 'teško, naporno', 'Uzbrdo je zahmetli, ali se s vrha dalje vidi.'],
  ['Nije hića', 'nije žurba', 'Nije hića. Bolje polahko al’ sigurno.'],
  ['+Sabur', 'strpljenje', 'Put u džennet saburom je popločan.', 'Wikicitat, Bosanske poslovice'],
  ['Hatar', 'obzir, naklonost prema nekome', 'Teži hatar nego sila.', 'Ljubušak 1887, str. 167'],
  ['Jorgan', 'pokrivač za spavanje', 'Pruži se koliko ti je jorgan dug.', 'E. Spahić, Paremia 22/2013'],
  ['Konak', 'prenoćište', 'Ovdje konak, sutra put pod noge.'],
  ['Vakat', 'vrijeme', 'Sve u svoj vakat.'],
  ['Bujrum', 'poziv gostu, izvoli', '„Bujrum, Musa, kupusa!“', 'Ljubušak 1887, str. 361'],
  ['Nimet', 'blagodat', 'I gutljaj izvorske vode je nimet. Elhamdulillah!'],
  ['Ne bendati', 'ne obazirati se', 'Ne bendaj grešku, probaj ponovo.'],
  ['Fildžan', 'šoljica za kahvu', 'Otvori oči k’o fildžane: nova riječ te čeka!', 'E. Spahić, Paremia 22/2013 (izraz „oči kao fildžani“)'],
  ['Hajmo', 'poziv na zajednički polazak', 'Hajmo! Još deset riječi do cilja etape.'],
  ['+Dram', 'stara mjera, oko 3 grama; oka je imala 400 drama', 'Više valja jedan dram pameti nego stotinu oka snage.', 'Ljubušak 1887, str. 32'],
  ['Ćuprija', 'most', 'Zastani na ćupriji radi muhabeta.'],
  ['+', '', 'Niko se nije naučan rodio.', 'Ljubušak 1887, str. 127'],
  ['Gajret', 'trud, zalaganje', 'Još malo gajreta, pa je Velika Kladuša pred tobom!'],
  ['+Komšija', 'susjed', 'Pazi komšiju kao brata.', 'Ljubušak 1887, str. 139'],
  ['+', '', 'Ko pita, ne skita.', 'Wikicitat, Bosanske poslovice'],
  ['Derman', 'lijek, pomoć', 'Za zaborav ima derman: ponavljanje.'],
  ['Mašala', 'izraz divljenja', 'MašaAllah, kakav pogled! MašaAllah i na tvom trudu.'],
  ['', '', 'Što možeš danas, ne ostavljaj za sutra.', 'Wikicitat, Bosanske poslovice'],
  ['Bereket', 'blagoslov, obilje dobra', 'Malo, ali redovno: u tome je bereket.'],
  ['Merhaba', 'pozdrav', 'Merhaba!'],
  ['Bezbeli', 'naravno, dabome', 'Idemo li dalje? Bezbeli!'],
  ['Ćejf', 'užitak, zadovoljstvo', 'Nijedan ćejf nije skup.', 'E. Spahić, Paremia 22/2013'],
  ['Nafaka', 'opskrba', 'Novi dan – nova nafaka.', 'Wikicitat, Bosanske poslovice'],
  ['+', '', 'Nema sreće bez nauke.', 'Ljubušak 1887, str. 112'],
  ['Selamet', 'sigurnost, spokoj', 'Sabur – selamet. Strpljen – spašen.', 'Wikicitat, Bosanske poslovice'],
  ['+', '', 'Bez razgovora nejma dogovora.', 'Ljubušak 1887, str. 20'],
  ['Vakat', 'vrijeme', 'Vakat prolazi, znanje ostaje.'],
  ['+Ibret', 'pouka', 'Za ibreta: koji priznaje svoje neznanje, taj je pametan.', 'Ljubušak 1887, str. 83'],
  ['Merak', 'poseban osjećaj uživanja', 'Baš je merak ovdje odmoriti.'],
  ['Rahatluk', 'spokojstvo, ugodnost', 'Kakav rahatluk!'],
  ['Đerdan', 'ogrlica, niz', 'Riječ po riječ, biser po biser: tako se niže đerdan.'],
  ['Dunjaluk', 'ovaj svijet', 'S planine se vidi koliko je dunjaluk velik i lijep.'],
  ['Jazuk', 'šteta, grehota', 'Jazuk je da se sve ne pojede! A još veći jazuk stati na pola puta.'],
  ['Hajr', 'dobro', 'Tiha voda brijege valja.'],
  ['+', '', 'Ko umije, njemu dvije.', 'Wikicitat, Bosanske poslovice'],
  ['+Mahana', 'mana, nedostatak', 'Nema ruže bez bodljike ni insana bez mahane.', 'Wikicitat, Bosanske poslovice'],
  ['Hajirli', 'sretan, blagoslovljen', 'Hajirli ti nastavak puta! Još deset riječi do cilja etape.'],
  ['+', '', 'Zrno do zrna pogača, kamen do kamena palača.', 'Ljubušak 1887, str. 63'],
  ['+', '', 'Čim tić okrilati, sam nauči lećeti.', 'Ljubušak 1887, str. 351, prevedena istočnjačka izreka'],
  ['+', '', 'Riječi treba mjeriti, a ne brojiti.', 'Ljubušak 1887, str. 319'],
  ['Musafir', 'putnik, gost', 'Musafir se u Blagaju uvijek lijepo dočeka. Danas je red na tebe.'],
  ['Šadrvan', 'ukrasna česma, vodoskok', 'Šadrvan žubori u avliji. Osvježi se, pa nastavi.'],
  ['Sokak', 'uska ulica', 'Sokak po sokak upozna se grad. Riječ po riječ upozna se ajet.'],
  ['Izun', 'dozvola', 'Imaš izun da predahneš. Put će te sačekati.'],
  ['Amanet', 'nešto povjereno na čuvanje', 'Znanje je amanet. Čuva se ponavljanjem.'],
  ['InšAllah', 'ako Bog da', 'Lijep trenutak da ponoviš riječi.'],
  ['Akšam', 'prvi mrak, večer', 'Akšam je. Jutro je pametnije od večeri!'],
  ['Hedija', 'dar, poklon', 'Nauči nekoga jednu riječ. Nema ljepše hedije.'],
  ['+', '', 'Jedan čovjek ne može sve znati, a svi ljudi sve znadu.', 'Ljubušak 1887, str. 365'],
  ['Harf', 'slovo', 'Jedan harf može promijeniti cijelo značenje. Gledaj pažljivo.'],
  ['Ilum', 'znanje', 'Maglić je najviši vrh u BiH, a za ilum vrha nema.'],
  ['Adet', 'običaj', 'Neka ti postane adet: svaki dan bar jedna riječ.'],
  ['Bejan', 'objašnjenje', 'Riječ sama malo kaže. U ajetu dobije svoj bejan.'],
  ['Ahbab', 'prijatelj', 'Preporuči aplikaciju ahbabu!'],
  ['Sijelo', 'večernje druženje', 'Nije znanje znanje znati, nego je znanje znanje dati.', 'Wikicitat, Bosanske poslovice'],
  ['Insan', 'čovjek', 'Insan uči dok je živ.'],
  ['Sevap', 'dobro djelo', 'I jedan grijeh mnogo je, a hiljadu sevapa malo je!', 'Ljubušak 1887, str. 215'],
  ['', '', 'Prijeko preče, naokolo bliže!'],
  ['Čikma', 'slijepa uličica', 'Kad zapne, nije čikma. Vrati se korak i ponovi riječ.'],
  ['Mahsuz', 'posebno, namjenski', 'Do Kušlata se ne ide usput, nego mahsuz. Mahsuz i ti nekom u zijaret otiđi!'],
  ['', '', 'Lijepa riječ i gvozdena vrata otvara.', 'V. Gunić, Na nebu paučina, 1999, str. 103'],
  ['Sač', 'metalni poklopac pod kojim se peče', 'Ne pravi pitu ko ima, nego ko je naučio.', 'Wikicitat, Bosanske poslovice'],
  ['', '', 'Bolje znati nego imati.', 'Wikicitat, Bosanske poslovice'],
  ['+Hator', 'obzir, pažnja (isto što i hatar)', 'Dobro pazi gostu hator, a nemoj nikome nezvan gost biti.', 'Ljubušak 1887, str. 383, prevedena istočnjačka izreka'],
  ['+', '', 'Insan je ćuprija preko koje svašta pređe.', 'Wikicitat, Bosanske poslovice'],
  ['Ćilim', 'tkani prostirač', 'Ćilim nastaje nit po nit, a znanje riječ po riječ.'],
  ['Ibrik', 'bakrena posuda za vodu', 'Napuni ibrik hladnom planinskom vodom. Trebat će za dalje.'],
  ['Sofra', 'niski okrugli sto', 'Za sofrom ruku, a među ljudima jezik pokrati.', 'Ljubušak 1887, str. 287'],
  ['Teferič', 'izlet i druženje u prirodi', 'Teferič na Trebeviću: Sarajevo pod nogama.'],
  ['Bašča', 'vrt', 'Znanje je kao bašča: traži da se zalijeva. Zato ponavljamo.'],
  ['+Hair', 'zadužbina, dobro djelo za sve', 'Besmrtan je onaj ko haire gradi.', 'Wikicitat, Bosanske poslovice'],
  ['Hajat', 'predsoblje', 'Čovjek bez zanata kao kuća bez hajata.', 'Ljubušak 1887, str. 198'],
  ['Han', 'svratište za putnike', 'U Morića han su stizali putnici i karavane. Danas stižeš i ti!'],
  ['Kaldrma', 'ulica popločana kamenom', 'Kaldrma se slaže kamen do kamena. Iza tebe je već preko hiljadu riječi!'],
  ['Medresa', 'islamska škola', 'Bez muke nema nauke.', 'Wikicitat, Bosanske poslovice'],
  ['Defter', 'bilježnica', 'U defteru već 1.030 riječi! Ostalo je još dvadeset.'],
  ['Sehara', 'ukrašeni sanduk za dragocjenosti', 'Tvoja sehara je skoro puna. Još deset riječi do velikog cilja! Svuda pođi, svojoj kući dođi.'],
];

const rest = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/src/content/ruta.json'), 'utf8')).filter((s) => s.type === 'rest');
const err = [];
if (RIJECI.length !== rest.length) err.push(`${RIJECI.length} riječi, a odmorišta ${rest.length}`);
const seen = new Set();
RIJECI.forEach(([w, m, t], i) => {
  const k = w.replace('+', '').toLowerCase();
  if (k && k !== 'vakat' && seen.has(k)) err.push(`dvaput: ${w}`); seen.add(k); // „Vakat“ je dvaput po želji korisnika
  if (!t || (k && !m)) err.push(`${i + 1}: prazno`);
  if (t.length > 100) err.push(`${i + 1} ${w}: predugo (${t.length})`);
  if (!t.toLowerCase().includes(k.replace(/^ne /, '').slice(0, 4))) console.log(`${i + 1} ${w}: riječ nije u poruci`);
});
if (err.length) { console.log(err.map((e) => `STOP: ${e}`).join('\n')); process.exit(1); }

const rows = RIJECI.map(([w, m, t], i) => `| ${i + 1} | ${VRSTE[i % 3]} · ${rest[i].place} | ${w.replace('+', '') ? `**${w.replace('+', '')}**` : ''}${w[0] === '+' ? ' *' : ''} | ${m} | ${t}${RIJECI[i][3] ? ` (${RIJECI[i][3]})` : ''} |`);
fs.writeFileSync(path.join(ROOT, 'docs/bs/stare-rijeci-prijedlog.md'), `# Stare riječi na predahu – prijedlog (84)

Redovi označeni sa * su novi prijedlozi za prazna mjesta; ostalo je korisnikov tekst.

| Br. | Mjesto | Riječ | Značenje | Poruka |
|---|---|---|---|---|
${rows.join('\n')}
`);
console.log(`OK: ${RIJECI.length} poruka, novih prijedloga ${RIJECI.filter(([w]) => w[0] === '+').length} → docs/bs/stare-rijeci-prijedlog.md`);
for (const i of [9, 47, 79]) console.log(i + 1, VRSTE[i % 3], rest[i].place, '→', RIJECI[i][0]);
console.log('riječi na putu:', rest[82].word, rest[83].word, '| cilj 5:', 'v. ruta.csv');
