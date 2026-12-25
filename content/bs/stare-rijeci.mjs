// Stare bosanske riječi na odmorištima: 84 poruke (jedna po odmorištu, redom kojim idu u ruta.csv).
// PRIJEDLOG, čeka pregled korisnika; u aplikaciju još nije ugrađeno.
// Pokretanje (iz korijena projekta):  node content/bs/stare-rijeci.mjs  → docs/bs/stare-rijeci-prijedlog.md
// '+' na početku = riječ nije s korisnikove liste (dodata da se nijedna ne ponovi).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const VRSTE = ['Konak', 'Han', 'Musafirhana']; // naizmjenično

export const RIJECI = [
  ['Bujrum', 'poziv gostu, dobrodošlica', 'Bujrum na prvi konak! Deset riječi je već tvoje.'],
  ['Merhaba', 'pozdrav', 'Merhaba! Čorba je na stolu, a iza tebe je već dvadeset riječi.'],
  ['Đul', 'ruža', 'U šerbetu miriše đul, a u pamćenju nova riječ.'],
  ['Rahat', 'miran, bezbrižan', 'Sjedi rahat kraj jezera. Put neće pobjeći.'],
  ['Zahmetli', 'teško, naporno', 'Uzbrdo je zahmetli, ali se s vrha dalje vidi. Tako je i s učenjem.'],
  ['Nije hića', 'nije žurba', 'Nije hića. Bolje jedna riječ dobro nego deset na brzinu.'],
  ['Sabur', 'strpljenje', 'Rijeka kamen oblikuje saburom. Tako se i riječi uče.'],
  ['Nur', 'svjetlost', 'U pećini je mrak, a svaka naučena riječ donese malo nura.'],
  ['+Taze', 'svježe', 'Pastrmka je najbolja taze. I riječi ponovi dok su taze.'],
  ['Konak', 'prenoćište', 'Ovo je pravi konak: večeras odmor, sutra se ide dalje.'],
  ['Sahat', 'sat', 'Sahat-kula kuca polahko i tačno. Malo svaki dan, pa se nakupi.'],
  ['+Ikram', 'gošćenje, počast gostu', 'Posavski lonac je ikram za goste. Počasti se, pa ponovi riječi.'],
  ['Nimet', 'blagodat', 'I gutljaj izvorske vode je nimet. Elhamdulillah!'],
  ['Ne bendati', 'ne obazirati se', 'Kanjon je tijesan, ali put prolazi. Ne bendaj grešku, probaj ponovo.'],
  ['Fildžan', 'šoljica za kahvu', 'Kahva se iz fildžana pije malo po malo. Tako se i uči.'],
  ['Hajmo', 'poziv na zajednički polazak', 'Hajmo! Još deset riječi do cilja etape.'],
  ['Čaršija', 'trgovačko središte grada', 'U čaršiji se trguje, a ovdje se skupljaju biseri.'],
  ['+Ćuprija', 'most', 'Svaka riječ je ćuprija od slova do značenja.'],
  ['+Kapija', 'velika ulazna vrata', 'U tvrđavu se ulazi kroz kapiju, a u ajet kroz riječ koju poznaješ.'],
  ['+Gajret', 'trud, zalaganje', 'Još malo gajreta, pa je Velika Kladuša pred tobom!'],
  ['Mahala', 'gradska četvrt, susjedstvo', 'U mahali se svi poznaju. Upoznaj i ti nove riječi.'],
  ['Behar', 'cvijet voćke', 'Prvo behar, pa plod. Riječ koju danas ponoviš sutra prepoznaš u ajetu.'],
  ['Derman', 'lijek, pomoć', 'Za zaborav ima derman: ponavljanje.'],
  ['+Mašala', 'izraz divljenja', 'Mašala, kakav pogled! Mašala i na tvom trudu.'],
  ['Avlija', 'kućno dvorište', 'Otoka je kao avlija usred rijeke. Sjedi i predahni.'],
  ['Bereket', 'blagoslov, obilje dobra', 'Malo, ali redovno: u tome je bereket.'],
  ['Hikmet', 'mudrost', 'Hikmet je kao izvor: ko dolazi često, nikad nije žedan.'],
  ['Mekteb', 'mjesto učenja, škola', 'U mektebu se uči slovo po slovo, a ovdje riječ po riječ.'],
  ['Ćejf', 'užitak, zadovoljstvo', 'Jezero, limunada i med: sve po ćejfu.'],
  ['Nafaka', 'opskrba', 'Mlinčići su mljeli nafaku za cijelo selo. I znanje je nafaka.'],
  ['Elif', 'prvo slovo arapskog alfabeta', 'Vodopad pada ravno kao elif. Sve počinje prvim slovom.'],
  ['Selamet', 'sigurnost, spokoj', 'S Vlašića siđi u selametu. Jajce te čeka.'],
  ['Muhabet', 'razgovor u prisnom društvu', 'Kahva uz Plavu vodu pije se polahko, radi muhabeta.'],
  ['+Vakat', 'vrijeme', 'Sahat-kula podsjeća: vakat prođe, a naučeno ostaje.'],
  ['Ibret', 'pouka', 'Stari grad je ibret: i kamen se kruni, a znanje se prenosi.'],
  ['Merak', 'poseban osjećaj uživanja', 'Prepoznati riječ u ajetu, to je pravi merak.'],
  ['Rahatluk', 'spokojstvo, ugodnost', 'Konji pasu, vjetar puše, nigdje žurbe. Kakav rahatluk!'],
  ['Đerdan', 'ogrlica, niz', 'Riječ po riječ, biser po biser: tako se niže đerdan.'],
  ['+Dunjaluk', 'ovaj svijet', 'S planine se vidi koliko je dunjaluk velik i lijep.'],
  ['Jazuk', 'šteta, grehota', 'Jazuk je da se sve ne pojede! A još veći jazuk stati na pola puta.'],
  ['Hajr', 'dobro', 'Nauči riječ, pa je prenesi drugom: hajr i tebi i njima.'],
  ['Sofra', 'trpeza', 'Sofra je puna: pura, maslo i sir. Bismillah, pa polahko.'],
  ['Đulistan', 'ružičnjak', 'Đul-šerbe na Bregavi miriše kao cijeli đulistan.'],
  ['Hajirli', 'sretan, blagoslovljen', 'Hajirli ti nastavak puta! Još deset riječi do cilja etape.'],
  ['Delil', 'dokaz, putokaz, vodič', 'Kroz pećinu te vodi delil, a do značenja te vodi ajet.'],
  ['Sabah', 'zora', 'Sabah na Hutovom blatu: ptice se bude, a s njima i nova volja.'],
  ['Kelime', 'riječ', 'Kelime po kelime, i eto cijelog ajeta.'],
  ['Musafir', 'putnik, gost', 'Musafir se u Blagaju uvijek lijepo dočeka. Danas je red na tebe.'],
  ['Šadrvan', 'ukrasna česma, vodoskok', 'Šadrvan žubori u avliji. Osvježi se, pa nastavi.'],
  ['Sokak', 'uska ulica', 'Sokak po sokak upozna se grad. Riječ po riječ upozna se ajet.'],
  ['Izun', 'dozvola', 'Imaš izun da predahneš. Put će te sačekati.'],
  ['Amanet', 'nešto povjereno na čuvanje', 'Znanje je amanet. Čuva se ponavljanjem.'],
  ['+Inšallah', 'ako Bog da', 'Prenj je visok, ali korak po korak stiže se, inšallah.'],
  ['+Akšam', 'prvi mrak, večer', 'Akšam se spušta na jezero. Lijep trenutak da ponoviš riječi.'],
  ['Hedija', 'dar, poklon', 'Nauči nekoga jednu riječ. Nema ljepše hedije.'],
  ['+Sahan', 'bakrena posuda s poklopcem', 'Ćevap stiže u sahanu. Podigni poklopac i vidi šta te čeka!'],
  ['Harf', 'slovo', 'Jedan harf može promijeniti cijelo značenje. Gledaj pažljivo.'],
  ['Ilum', 'znanje', 'Maglić je najviši vrh u BiH, a za ilum vrha nema.'],
  ['+Adet', 'običaj', 'Neka ti bude adet: svaki dan bar jedna riječ.'],
  ['Bejan', 'objašnjenje', 'Riječ sama malo kaže. U ajetu dobije svoj bejan.'],
  ['+Ahbab', 'prijatelj', 'Piva i Tara se sastanu, pa dalje idu zajedno. I učiti je lakše s ahbabom.'],
  ['+Sijelo', 'večernje druženje', 'Uštipci su gotovi, sijelo može početi. Pokaži društvu šta znaš!'],
  ['+Insan', 'čovjek', 'Insan uči dok je živ.'],
  ['+Džezva', 'posuda za kuhanje kahve', 'Džezva traži strpljenje, a dobra kahva ga vrijedi. I učenje isto.'],
  ['+Sevap', 'dobro djelo', 'Nekad su ljudi gradili ćuprije radi sevapa. I pomoći nekom da uči je sevap.'],
  ['Čikma', 'slijepa uličica', 'Kad zapne, nije čikma. Vrati se korak i ponovi riječ.'],
  ['Mahsuz', 'posebno, namjenski', 'Do Kušlata se ne ide usput, nego mahsuz. Mahsuz i ti nekom u zijaret otiđi!'],
  ['+Pendžer', 'prozor', 'S tvrđave gledaš Drinu kao s pendžera. Svaka riječ otvara jedan pendžer.'],
  ['+Česma', 'izgrađen izvor vode', 'Česma teče i kad niko ne gleda. Uči i ti tako, svaki dan.'],
  ['Merdžan', 'koralj', 'Merdžan se u Kuranu spominje uz biser (55:22).'],
  ['Zijaret', 'posjeta', 'Lijep je zijaret vodopadu, a još ljepši rodbini. Kome ćeš ti?'],
  ['Šeher', 'grad', 'Preko Kozije ćuprije se nekad ulazilo u šeher. Još malo, pa smo tu!'],
  ['Ćilim', 'tkani prostirač', 'Ćilim nastaje nit po nit, a znanje riječ po riječ.'],
  ['+Ibrik', 'bakrena posuda za vodu', 'Napuni ibrik hladnom planinskom vodom. Trebat će za dalje.'],
  ['Sinija', 'niski okrugli sto', 'Bosanski lonac je na siniji, svi sjede ukrug. Ima mjesta i za tebe.'],
  ['+Komšija', 'susjed', 'Podijeli s komšijom uštipke i jednu novu riječ.'],
  ['+Bašča', 'vrt', 'Znanje je kao bašča: traži da se zalijeva. Zato ponavljamo.'],
  ['Divan', 'razgovor, sijelo', 'Na ćupriji se zastane radi divana, pa se ide dalje.'],
  ['+Esnaf', 'zanatlije', 'Esnaf u Kazandžiluku kuje udarac po udarac. I zanat i riječi uče se ponavljanjem.'],
  ['Han', 'svratište za putnike', 'U Morića han su stizali putnici i karavane. Danas stižeš i ti!'],
  ['+Kaldrma', 'ulica popločana kamenom', 'Kaldrma se slaže kamen do kamena. Iza tebe je već preko hiljadu riječi!'],
  ['+Medresa', 'škola islamskih nauka', 'U Kuršumliji medresi učile su se generacije. Sad učiš i ti.'],
  ['Defter', 'bilježnica', 'Upiši u defter: 1.030 riječi! Ostalo je još dvadeset.'],
  ['Sehara', 'ukrašeni sanduk za dragocjenosti', 'Tvoja sehara je skoro puna. Još deset riječi do velikog cilja!'],
];

const rest = JSON.parse(fs.readFileSync(path.join(ROOT, 'app/src/content/ruta.json'), 'utf8')).filter((s) => s.type === 'rest');
const err = [];
if (RIJECI.length !== rest.length) err.push(`${RIJECI.length} riječi, a odmorišta ${rest.length}`);
const seen = new Set();
RIJECI.forEach(([w, m, t], i) => {
  const k = w.replace('+', '').toLowerCase();
  if (seen.has(k)) err.push(`dvaput: ${w}`); seen.add(k);
  if (!m || !t) err.push(`${i + 1}: prazno`);
  if (t.length > 95) err.push(`${i + 1} ${w}: predugo (${t.length})`);
  if (!t.toLowerCase().includes(k.replace(/^ne /, '').slice(0, 4))) err.push(`${i + 1} ${w}: riječ nije u poruci`);
});
if (err.length) { console.log(err.map((e) => `STOP: ${e}`).join('\n')); process.exit(1); }

const rows = RIJECI.map(([w, m, t], i) => `| ${i + 1} | ${VRSTE[i % 3]} · ${rest[i].place} | **${w.replace('+', '')}**${w[0] === '+' ? ' *' : ''} | ${m} | ${t} |`);
fs.writeFileSync(path.join(ROOT, 'docs/bs/stare-rijeci-prijedlog.md'), `# Stare riječi na odmorištima – prijedlog (84)

Riječi označene sa * nisu s korisnikove liste; dodate su da se nijedna riječ ne ponovi.

| Br. | Mjesto | Riječ | Značenje | Poruka |
|---|---|---|---|---|
${rows.join('\n')}
`);
console.log(`OK: ${RIJECI.length} poruka, dodatih riječi ${RIJECI.filter(([w]) => w[0] === '+').length} → docs/bs/stare-rijeci-prijedlog.md`);
for (const i of [9, 47, 79]) console.log(i + 1, VRSTE[i % 3], rest[i].place, '→', RIJECI[i][0]);
console.log('riječi na putu:', rest[82].word, rest[83].word, '| cilj 5:', 'v. ruta.csv');
