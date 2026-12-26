/**
 * Crteži osvojene obuće (pogled sa strane, prsti desno, okvir 100×100): svaki trofej izgleda kao ono što mu piše u nazivu
 * (nazivi: content/ruta.json, id: lib/rewards BOOTS). Početna patika je u components/EtapaIcon (LowSneaker).
 * Dijelovi se crtaju redom: `d` putanja, `f` boja ispune, `s` boja linije (bez nje obris), `w` debljina linije.
 */
export interface ShoePart { d: string; f?: string; s?: string; w?: number }

const INK = '#2E1A12';
const GOLD = '#F2C14E';
const PEARL = '#F6F7F1';

const outline = (d: string, f: string): ShoePart => ({ d, f, s: INK, w: 2.6 });
const line = (d: string, s: string, w = 2): ShoePart => ({ d, s, w });
const dot = (x: number, y: number, r: number, f: string): ShoePart => ({ d: `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`, f });
const rhomb = (x: number, y: number, a: number, b: number, f: string): ShoePart => ({ d: `M${x},${y - b} L${x + a},${y} L${x},${y + b} L${x - a},${y} Z`, f });

/** pomak po visini, da niska obuća stoji u sredini */
export const SHOE_DY: Record<string, number> = { 'trofej-10': -5, 'trofej-21': -10 };

export const SHOES: Record<string, ShoePart[]> = {
  // mehke kožne mestve: meka kožna čarapa do članka, bez tvrdog đona i potpetice
  'trofej-3': [
    outline('M28,22 Q43,16 58,22 L58,46 Q61,55 73,58 Q93,63 95,75 Q95,82 87,82 L31,82 Q21,82 22,71 Q27,58 28,46 Z', '#A9713F'),
    { d: 'M59,50 Q66,57 74,60 Q90,64 92,74 Q76,68 62,68 Q54,60 59,50 Z', f: '#C28A54' },
    { d: 'M28,22 Q43,28 58,22 Q43,16 28,22 Z', f: '#4C2D18' },
    outline('M28,23 Q43,29 58,23 L58,33 Q43,38 28,33 Z', '#D9AE7A'),
    line('M33,49 Q44,55 55,49', '#7A4B25'), line('M32,57 Q44,63 57,57', '#7A4B25'),
    line('M25,76 Q58,79 92,76', '#7A4B25', 1.8),
    line('M43,38 L43,48', '#7A4B25', 1.6),
  ],
  // sedefom ukrašene nanule: drvena obuća na dvije visoke nožice, kaiš preko stopala, umeci od sedefa
  'trofej-7': [
    outline('M14,52 L33,52 L37,84 L11,84 Z', '#A9763F'), outline('M63,52 L82,52 L86,84 L60,84 Z', '#A9763F'),
    outline('M48,47 Q52,22 69,19 Q84,20 90,45 Z', '#9E2B2B'),
    line('M53,41 Q57,28 69,26 Q80,27 85,40', GOLD, 2.2),
    outline('M5,45 Q24,52 48,46 Q74,39 95,43 Q98,50 93,55 Q50,60 8,56 Q3,51 5,45 Z', '#CB9A5C'),
    ...[15, 27, 39, 51, 63, 75, 87].map((x, i) => rhomb(x, [52, 53, 52.6, 51.4, 50.2, 49.4, 49.2][i], 3.6, 2.8, PEARL)),
    rhomb(24, 69, 5, 8, PEARL), rhomb(73, 69, 5, 8, PEARL),
    dot(24, 69, 1.8, '#8FC4C4'), dot(73, 69, 1.8, '#8FC4C4'),
    dot(62, 36, 2.6, PEARL), dot(70, 33, 3, PEARL), dot(78, 36, 2.6, PEARL),
  ],
  // planinske kundure: niska kožna cipela na pertle, debeo narezan đon
  'trofej-10': [
    outline('M43,38 L50,24 L60,28 L60,46 Z', '#8A5C3D'),
    outline('M14,73 L14,45 Q14,35 23,35 L44,35 Q50,36 53,42 Q61,51 75,54 Q95,58 96,73 Z', '#6B432C'),
    { d: 'M15.5,72 L15.5,53 Q31,54 32,72 Z', f: '#4A2D1D' },
    { d: 'M79,56 Q93,60 94.5,72 L75,72 Q73,62 79,56 Z', f: '#4A2D1D' },
    line('M14,42 Q30,46 47,38', '#A87650', 3.4),
    line('M36,70 Q38,55 51,48', '#C99A6C', 1.3),
    line('M45,47 L57,40', GOLD, 3), line('M50,54 L62,46.5', GOLD, 3), line('M57,59.5 L68,51.5', GOLD, 3),
    outline('M9,72 L98,72 Q100,79 96,84 L88,84 L86,80 L80,80 L78,84 L71,84 L69,80 L63,80 L61,84 L54,84 L50,79 L41,79 L41,87 L9,87 Z', '#231712'),
    line('M12,75.5 L96,75.5', '#8A6A50', 1.4),
  ],
  // hercegovački opanci oputari: pleteni kožni opanak s povijenim vrhom i vezeni priglavak (čarapa)
  'trofej-14': [
    outline('M25,14 Q40,10 55,14 L55,44 Q61,52 74,58 L70,68 L22,68 Q24,40 25,14 Z', '#F4EBD6'),
    { d: 'M25.6,18 L54.4,18 L54.4,23 L25.6,23 Z', f: '#B3262B' },
    line('M27,33 L31.5,27 L36,33 L40.5,27 L45,33 L49.5,27 L53.5,33', '#1F4E8C', 2.4),
    { d: 'M25,37 L54.6,37 L54.6,40 L25,40 Z', f: '#B3262B' },
    rhomb(32, 46.5, 3.4, 4, '#B3262B'), rhomb(41, 46.5, 3.4, 4, '#1F4E8C'), rhomb(50, 46.5, 3.4, 4, '#B3262B'),
    outline('M42,62 Q50,47 60,49 Q74,54 80,64 Q60,72 42,62 Z', '#DDAE70'),
    line('M48,64 L58,50 M56,66 L67,53 M65,67 L74,58 M47,57 L62,67 M53,51 L71,66 M62,50.5 L77,62', '#7E4E25', 1.7),
    outline('M12,72 Q9,57 19,54 Q29,64 45,62 Q62,67 78,63 Q88,60 90,51 Q91,43 98,42 Q102,60 92,75 Q86,83 74,83 L24,83 Q13,82 12,72 Z', '#B5743A'),
    line('M18,60 Q30,70 46,68 Q64,72 80,69 Q90,66 95,54', '#E7BE86', 1.8),
    line('M17,77 L84,77', '#7E4E25', 1.8),
  ],
  // carske karavanske čizme: visoka crvena čizma sa zlatnim vezom
  'trofej-18': [
    outline('M27,8 L61,8 L60,47 Q63,57 77,60 Q95,64 96,77 L23,77 Q26,61 27,47 Z', '#A92A2A'),
    { d: 'M28.4,17 L36,17 L35,47 Q33,62 32,75.6 L24.6,75.6 Q27,61 28.4,47 Z', f: '#861F20' },
    outline('M25,6 L63,6 L62,18 L26,18 Z', GOLD),
    ...[32, 40, 48, 56].map((x) => rhomb(x, 12, 2.6, 3.6, '#A92A2A')),
    { d: 'M47,23 L54,33 L47,43 L40,33 Z', f: GOLD }, { d: 'M47,28 L50.5,33 L47,38 L43.5,33 Z', f: '#A92A2A' },
    dot(47, 48, 2, GOLD), dot(47, 54, 1.6, GOLD),
    line('M63,58 Q58,66 61,76', GOLD, 2.2), line('M69,70 Q76,62 84,70 Q80,75 76,70', GOLD, 2.2), dot(89, 73, 1.6, GOLD),
    outline('M21,76 L97,76 Q99,82 94,83 L52,83 L46,81 L45,91 L22,91 Z', '#2B1713'),
  ],
  // sarajevske jemenije: plitka crvena cipela šiljatog, povijenog vrha, vezena srmom (zlatovez)
  'trofej-21': [
    { d: 'M17,48 Q36,44 56,50 L48,66 L22,66 Z', f: '#7A1519', s: INK, w: 2.2 },
    outline('M8,72 Q6,52 16,48 Q24,50 31,61 Q42,67 51,56 Q57,48 66,53 Q79,61 88,53 Q91,43 99,37 Q104,57 95,73 Q92,78 86,78 L15,78 Q9,78 8,72 Z', '#C8202B'),
    line('M16,51.5 Q23,54 30,65 Q43,71 53,59 Q58,52 65,56.5 Q79,65 90,56 Q93,48 97.5,44', GOLD, 2.8),
    // srma: cvijet na prednjem dijelu, grančica i list na peti
    ...[0, 1, 2, 3, 4].map((k) => { const a = -Math.PI / 2 + (k * 2 * Math.PI) / 5; return dot(+(68 + Math.cos(a) * 4.4).toFixed(2), +(67.5 + Math.sin(a) * 4.4).toFixed(2), 2.5, GOLD); }),
    dot(68, 67.5, 2, '#FFF3C9'),
    line('M75,69 Q82,72 88,64 M80,70.5 Q80,66 84,64.5', GOLD, 1.9), line('M61,69 Q54,74 46,71 M54,72 Q53,68 56,66', GOLD, 1.9),
    line('M14,70 Q18,60 24,68 Q28,75 36,71', GOLD, 1.9), dot(17, 60, 1.8, GOLD), dot(39, 73, 1.6, GOLD),
    outline('M10,77 L91,77 Q88,84 80,84 L15,84 Q10,83 10,77 Z', '#5B3218'),
    line('M14,80.5 L84,80.5', '#D7A860', 1.2),
  ],
};
