/**
 * Ilustracije 20 etapa (lista „20 Etappen – Quran-Wortwanderung“): minimalistički prirodni svijet,
 * jednostavni oblici, nježne usklađene boje, jasne staze. Bez zastava država.
 *
 * Svaka scena je nacrtana u okviru 360×170 i ima tri sloja: daleko (far), srednje (mid), naprijed (front),
 * da se daleki slojevi pri skrolu mogu pomjerati sporije (parallax). Crta se s `preserveAspectRatio="xMidYMax slice"`,
 * pa scena popuni svaku širinu, a dno (staza, kuće) uvijek ostaje vidljivo.
 */
import type { ReactNode } from 'react';
import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

export const ART_W = 360;
export const ART_H = 170;
const W = ART_W;
const H = ART_H;

/** Paleta: nježni, usklađeni tonovi prirode. */
export const P = {
  far: '#B9D0DC', farHigh: '#A9C3D3', snow: '#FFFFFF',
  mid: '#9CC5B4', midDark: '#86B3A4', midRock: '#A9B9BF',
  hill: '#C9E1A2', hill2: '#B5D58F', meadow: '#BFDC94', meadowLight: '#D2E8AA',
  pine: '#4F8D6B', pineDark: '#3E7558', pineLight: '#74A988', pineFar: '#A7CDB5',
  leaf: '#7FB47F', leafDark: '#5F9B69', trunk: '#8D6B50',
  path: '#F1E1B9', water: '#A9D6E6',
  rock: '#C9D0D6', rockDark: '#AEB8C0', rockLight: '#E1E6EA', snowField: '#EEF3F7',
  wood: '#CC9A62', woodDark: '#9A6A42', roof: '#8C5B3E', win: '#F7E8BC',
  stone: '#DAD2C4', stoneDark: '#BDB2A1', stoneRoof: '#6F808E',
  house: '#F5EFE3', houseRoof: '#C98A6B',
  flowerW: '#FFFFFF', flowerY: '#F5D46E', flowerP: '#F3B2C0',
  green: '#2F5E3E', cream: '#FBF7EE',
};

/** Deterministički "slučajni" brojevi: ista etapa uvijek izgleda isto. */
function rng(seed: number) {
  let a = seed * 9301 + 49297;
  return () => {
    a = (a * 1103515245 + 12345) % 2147483648;
    return a / 2147483648;
  };
}

type Pt = [number, number];

/** Greben kroz tačke (od x=0 do x=360) s bijelim kapama na vrhovima višim od `capBelow`. */
function Ridge({ pts, fill, capBelow, capFrac = 0.3 }: { pts: Pt[]; fill: string; capBelow?: number; capFrac?: number }) {
  const d = `M0,${H} ${pts.map(([x, y]) => `L${x},${y}`).join(' ')} L${W},${H} Z`;
  const caps: string[] = [];
  if (capBelow !== undefined) {
    pts.forEach(([x, y], i) => {
      const l = pts[i - 1]; const r = pts[i + 1];
      if (!l || !r || y >= capBelow || y >= l[1] || y >= r[1]) return;
      const L: Pt = [x + (l[0] - x) * capFrac, y + (l[1] - y) * capFrac];
      const R: Pt = [x + (r[0] - x) * capFrac, y + (r[1] - y) * capFrac];
      const low = Math.min(L[1], R[1]);
      caps.push(`M${L[0]},${L[1]} L${x},${y} L${R[0]},${R[1]} L${x + (R[0] - x) * 0.45},${low - (low - y) * 0.18} L${x + (R[0] - x) * 0.05},${low + 2} L${x + (L[0] - x) * 0.5},${low - (low - y) * 0.22} Z`);
    });
  }
  return (
    <G>
      <Path d={d} fill={fill} />
      {caps.map((c, i) => <Path key={i} d={c} fill={P.snow} opacity={0.95} />)}
    </G>
  );
}

export function Pine({ x, y, s = 1, c = P.pine }: { x: number; y: number; s?: number; c?: string }) {
  const d = `M${x},${y - 46 * s} L${x + 10 * s},${y - 31 * s} L${x + 6 * s},${y - 31 * s} L${x + 14 * s},${y - 18 * s} L${x + 8 * s},${y - 18 * s} L${x + 17 * s},${y - 5 * s} L${x - 17 * s},${y - 5 * s} L${x - 8 * s},${y - 18 * s} L${x - 14 * s},${y - 18 * s} L${x - 6 * s},${y - 31 * s} L${x - 10 * s},${y - 31 * s} Z`;
  return (
    <G>
      <Rect x={x - 2.4 * s} y={y - 6 * s} width={4.8 * s} height={6 * s} fill={P.trunk} />
      <Path d={d} fill={c} />
    </G>
  );
}

/** Listopadno drvo: deblo i krošnja od tri kruga. */
export function Tree({ x, y, s = 1, c = P.leaf, c2 = P.leafDark }: { x: number; y: number; s?: number; c?: string; c2?: string }) {
  return (
    <G>
      <Rect x={x - 3 * s} y={y - 22 * s} width={6 * s} height={22 * s} rx={2 * s} fill={P.trunk} />
      <Circle cx={x - 9 * s} cy={y - 28 * s} r={12 * s} fill={c2} />
      <Circle cx={x + 9 * s} cy={y - 29 * s} r={12 * s} fill={c2} />
      <Circle cx={x} cy={y - 40 * s} r={15 * s} fill={c} />
    </G>
  );
}

export function Bush({ x, y, s = 1, c = P.leafDark }: { x: number; y: number; s?: number; c?: string }) {
  return (
    <G>
      <Circle cx={x - 7 * s} cy={y - 5 * s} r={7 * s} fill={c} />
      <Circle cx={x + 6 * s} cy={y - 5 * s} r={8 * s} fill={c} />
      <Circle cx={x} cy={y - 10 * s} r={8 * s} fill={c} />
    </G>
  );
}

function Cloud({ x, y, s = 1, o = 0.9 }: { x: number; y: number; s?: number; o?: number }) {
  return (
    <G opacity={o}>
      <Circle cx={x} cy={y} r={9 * s} fill="#FFFFFF" />
      <Circle cx={x + 12 * s} cy={y - 5 * s} r={12 * s} fill="#FFFFFF" />
      <Circle cx={x + 26 * s} cy={y} r={9 * s} fill="#FFFFFF" />
      <Rect x={x - 4 * s} y={y} width={34 * s} height={8 * s} rx={4 * s} fill="#FFFFFF" />
    </G>
  );
}

export function Rock({ x, y, s = 1, c = P.rock, c2 = P.rockDark }: { x: number; y: number; s?: number; c?: string; c2?: string }) {
  return (
    <G>
      <Path d={`M${x - 16 * s},${y} L${x - 11 * s},${y - 11 * s} L${x - 2 * s},${y - 17 * s} L${x + 10 * s},${y - 12 * s} L${x + 16 * s},${y} Z`} fill={c} />
      <Path d={`M${x - 2 * s},${y - 17 * s} L${x + 10 * s},${y - 12 * s} L${x + 16 * s},${y} L${x + 3 * s},${y} Z`} fill={c2} />
    </G>
  );
}

/** Drvena kuća (Waldhütte, Almhütte). `y` je tlo. */
function WoodHut({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G>
      <Rect x={x + 10 * s} y={y - 44 * s} width={6 * s} height={12 * s} fill={P.woodDark} />
      <Rect x={x - 22 * s} y={y - 26 * s} width={44 * s} height={26 * s} fill={P.wood} />
      <Path d={`M${x - 22 * s},${y - 17 * s} L${x + 22 * s},${y - 17 * s} M${x - 22 * s},${y - 8 * s} L${x + 22 * s},${y - 8 * s}`} stroke={P.woodDark} strokeWidth={1.2 * s} opacity={0.5} />
      <Path d={`M${x - 28 * s},${y - 24 * s} L${x},${y - 46 * s} L${x + 28 * s},${y - 24 * s} Z`} fill={P.roof} />
      <Rect x={x - 5 * s} y={y - 15 * s} width={10 * s} height={15 * s} rx={1.5 * s} fill={P.woodDark} />
      <Rect x={x - 17 * s} y={y - 19 * s} width={8 * s} height={7 * s} fill={P.win} />
      <Rect x={x + 9 * s} y={y - 19 * s} width={8 * s} height={7 * s} fill={P.win} />
    </G>
  );
}

/** Kamena planinska kuća (Berghütte / Gebirgshütte), bez zastave. */
function StoneHut({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G>
      <Rect x={x - 26 * s} y={y - 26 * s} width={52 * s} height={26 * s} fill={P.stone} />
      <Path d={`M${x - 26 * s},${y - 13 * s} L${x - 14 * s},${y - 13 * s} M${x + 14 * s},${y - 6 * s} L${x + 26 * s},${y - 6 * s}`} stroke={P.stoneDark} strokeWidth={1.4 * s} />
      <Path d={`M${x - 31 * s},${y - 24 * s} L${x - 4 * s},${y - 44 * s} L${x + 31 * s},${y - 24 * s} Z`} fill={P.stoneRoof} />
      <Rect x={x - 6 * s} y={y - 15 * s} width={11 * s} height={15 * s} rx={1.5 * s} fill={P.woodDark} />
      <Rect x={x - 20 * s} y={y - 20 * s} width={8 * s} height={7 * s} fill={P.win} />
      <Rect x={x + 11 * s} y={y - 20 * s} width={8 * s} height={7 * s} fill={P.win} />
    </G>
  );
}

function House({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G>
      <Rect x={x - 10 * s} y={y - 12 * s} width={20 * s} height={12 * s} fill={P.house} />
      <Path d={`M${x - 13 * s},${y - 11 * s} L${x},${y - 22 * s} L${x + 13 * s},${y - 11 * s} Z`} fill={P.houseRoof} />
      <Rect x={x - 2.5 * s} y={y - 7 * s} width={5 * s} height={7 * s} fill={P.woodDark} />
    </G>
  );
}

function Bench({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G fill={P.woodDark}>
      <Rect x={x - 20 * s} y={y - 18 * s} width={40 * s} height={4 * s} rx={1.5 * s} fill={P.wood} />
      <Rect x={x - 20 * s} y={y - 11 * s} width={40 * s} height={4 * s} rx={1.5 * s} fill={P.wood} />
      <Rect x={x - 16 * s} y={y - 8 * s} width={3 * s} height={8 * s} />
      <Rect x={x + 13 * s} y={y - 8 * s} width={3 * s} height={8 * s} />
    </G>
  );
}

function SignPost({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <G>
      <Rect x={x - 2 * s} y={y - 30 * s} width={4 * s} height={30 * s} fill={P.woodDark} />
      <Path d={`M${x - 14 * s},${y - 30 * s} L${x + 12 * s},${y - 30 * s} L${x + 17 * s},${y - 25 * s} L${x + 12 * s},${y - 20 * s} L${x - 14 * s},${y - 20 * s} Z`} fill={P.wood} />
    </G>
  );
}

function Sun({ x, y, r = 14, c = '#FFF1C4', rays }: { x: number; y: number; r?: number; c?: string; rays?: boolean }) {
  return (
    <G>
      {rays ? <Circle cx={x} cy={y} r={r * 1.9} fill={c} opacity={0.35} /> : null}
      <Circle cx={x} cy={y} r={r} fill={c} />
    </G>
  );
}

/** Red borova između x0 i x1 na tlu y0. */
function pines(seed: number, x0: number, x1: number, y0: number, n: number, s0: number, s1: number, c: string) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n + (r() - 0.5) * ((x1 - x0) / n) * 0.7;
    return <Pine key={`p${seed}-${i}`} x={x} y={y0 + r() * 5} s={s0 + r() * (s1 - s0)} c={c} />;
  });
}

/** Cvjetići u pravougaoniku. */
function flowers(seed: number, x0: number, x1: number, y0: number, y1: number, n: number, colors = [P.flowerW, P.flowerY, P.flowerW, P.flowerP]) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => (
    <Circle key={`f${seed}-${i}`} cx={x0 + r() * (x1 - x0)} cy={y0 + r() * (y1 - y0)} r={1.6 + r() * 1.2} fill={colors[i % colors.length]} />
  ));
}

function rocks(seed: number, x0: number, x1: number, y0: number, y1: number, n: number, s0 = 0.5, s1 = 1) {
  const r = rng(seed);
  return Array.from({ length: n }, (_, i) => <Rock key={`r${seed}-${i}`} x={x0 + r() * (x1 - x0)} y={y0 + r() * (y1 - y0)} s={s0 + r() * (s1 - s0)} />);
}

/** Staza kao traka pijeska između lijeve i desne ivice (niz tačaka od dna prema gore). */
function Trailway({ d, c = P.path, w = 9 }: { d: string; c?: string; w?: number }) {
  return <Path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;
}

// ---------- daleke planine ----------
const FAR_LOW: Pt[] = [[0, 110], [40, 90], [72, 104], [120, 72], [162, 100], [206, 80], [250, 98], [302, 70], [342, 92], [360, 86]];
const FAR_MID: Pt[] = [[0, 96], [44, 66], [84, 90], [132, 52], [176, 86], [222, 60], [266, 88], [310, 54], [360, 80]];
const FAR_HIGH: Pt[] = [[0, 88], [36, 50], [80, 82], [130, 30], [176, 72], [222, 40], [268, 78], [312, 36], [360, 64]];

export interface Art { sky: [string, string]; far: ReactNode; mid: ReactNode; front: ReactNode }

const SKY: [string, string] = ['#CFE7F2', '#F4FAF2'];
const SKY_WOOD: [string, string] = ['#D6EBDD', '#EFF7EC'];
const SKY_SUN: [string, string] = ['#FFF2CF', '#F4FAEC'];
const SKY_HIGH: [string, string] = ['#D2E5F3', '#F4F8FB'];
const SKY_DAWN: [string, string] = ['#F9DFC4', '#E7F0F8'];

const clouds = (a: number, b: number) => (
  <G>
    <Cloud x={a} y={74} s={0.8} o={0.85} />
    <Cloud x={b} y={86} s={0.6} o={0.8} />
  </G>
);

/** Scena etape `n` (1–20). */
export function artOf(n: number): Art {
  switch (n) {
    case 1: // Tal: široka dolina, rijeka, sela
      return {
        sky: SKY,
        far: <G><Sun x={292} y={70} r={13} />{clouds(40, 190)}<Ridge pts={FAR_LOW} fill={P.far} capBelow={86} /></G>,
        mid: (
          <G>
            <Path d="M0,110 C70,106 130,124 188,146 L188,170 L0,170 Z" fill={P.hill2} />
            <Path d="M360,106 C290,106 232,126 172,146 L172,170 L360,170 Z" fill={P.hill} />
            {pines(11, 0, 80, 118, 4, 0.4, 0.55, P.pineLight)}
            {pines(12, 280, 360, 116, 4, 0.4, 0.55, P.pineLight)}
          </G>
        ),
        front: (
          <G>
            <Path d="M0,170 L0,152 C90,142 270,142 360,152 L360,170 Z" fill={P.meadow} />
            <Path d="M180,140 C196,148 160,152 172,159 C184,166 152,167 150,170 L198,170 C192,166 204,160 194,154 C186,148 198,145 188,140 Z" fill={P.water} />
            <House x={128} y={150} s={0.75} />
            <House x={146} y={154} s={0.6} />
            <House x={226} y={152} s={0.7} />
            <Bush x={104} y={156} s={0.7} />
            <Pine x={16} y={170} s={1.1} c={P.pine} />
            <Pine x={40} y={172} s={0.8} c={P.pineDark} />
            <Pine x={338} y={170} s={1.15} c={P.pine} />
            <Pine x={312} y={172} s={0.75} c={P.pineDark} />
          </G>
        ),
      };
    case 2: // Wiese: otvorena livada s cvijećem, lagan put
      return {
        sky: SKY,
        far: <G><Sun x={70} y={66} r={12} />{clouds(150, 280)}<Ridge pts={FAR_LOW} fill={P.far} capBelow={86} /></G>,
        mid: (
          <G>
            <Path d="M0,124 C80,106 160,118 220,112 C280,106 330,114 360,110 L360,170 L0,170 Z" fill={P.hill2} />
            {pines(21, 250, 360, 116, 5, 0.38, 0.5, P.pineLight)}
          </G>
        ),
        front: (
          <G>
            <Path d="M0,170 L0,136 C100,124 220,132 360,128 L360,170 Z" fill={P.meadow} />
            <Trailway d="M160,172 C170,156 206,150 222,140 C232,134 244,131 256,129" />
            {flowers(22, 0, 150, 142, 168, 26)}
            {flowers(23, 214, 360, 140, 168, 26)}
            <Bush x={30} y={150} s={0.6} c={P.leaf} />
          </G>
        ),
      };
    case 3: // Waldanfang: s livade u šumu, putokaz
      return {
        sky: SKY,
        far: <G>{clouds(30, 150)}<Ridge pts={FAR_LOW} fill={P.far} capBelow={86} /></G>,
        mid: (
          <G>
            <Path d="M0,122 C90,110 200,116 360,108 L360,170 L0,170 Z" fill={P.hill2} />
            {pines(31, 200, 360, 114, 8, 0.45, 0.65, P.pineLight)}
          </G>
        ),
        front: (
          <G>
            <Path d="M0,170 L0,138 C90,130 200,136 360,132 L360,170 Z" fill={P.meadow} />
            <Trailway d="M70,172 C110,160 160,156 196,150 C224,145 246,141 270,140" />
            {flowers(32, 0, 120, 142, 166, 12)}
            <Pine x={238} y={150} s={0.95} c={P.pine} />
            <Tree x={268} y={152} s={1.25} />
            <Tree x={306} y={148} s={1.6} c={P.leafDark} c2={P.pine} />
            <Pine x={346} y={164} s={1.3} c={P.pineDark} />
            <SignPost x={190} y={150} s={1} />
          </G>
        ),
      };
    case 4: // Tiefer Wald: gusta šuma, visoko drveće, uska staza, svjetlo kroz krošnje
    case 7: { // Tiefer Wald (drugi): još gušće, račvanje staze
      const second = n === 7;
      return {
        sky: SKY_WOOD,
        far: <G>{pines(second ? 71 : 41, -10, 370, 118, 15, 0.9, 1.2, P.pineFar)}</G>,
        mid: (
          <G>
            <Path d="M0,170 L0,138 L360,138 L360,170 Z" fill="#A9CC98" />
            {pines(second ? 72 : 42, -10, 370, 142, second ? 13 : 11, 1.1, 1.5, P.pineLight)}
            <Path d="M250,0 L282,0 L196,150 L170,150 Z" fill="#FFFFFF" opacity={0.2} />
            <Path d="M300,0 L318,0 L228,150 L212,150 Z" fill="#FFFFFF" opacity={0.16} />
          </G>
        ),
        front: (
          <G>
            <Path d="M0,170 L0,152 C120,146 240,148 360,152 L360,170 Z" fill="#9CC48A" />
            {second
              ? <G><Trailway d="M180,176 C182,162 172,156 158,148" w={11} /><Trailway d="M180,166 C192,158 204,152 220,148" w={9} /></G>
              : <Trailway d="M176,176 C190,162 168,156 186,146" w={12} />}
            <Pine x={18} y={172} s={2.1} c={P.pineDark} />
            <Pine x={66} y={170} s={1.7} c={P.pine} />
            <Pine x={112} y={168} s={1.3} c={P.pineDark} />
            <Pine x={254} y={168} s={1.3} c={P.pineDark} />
            <Pine x={298} y={170} s={1.7} c={P.pine} />
            <Pine x={344} y={172} s={2.1} c={P.pineDark} />
            {second ? <Bush x={140} y={166} s={0.7} /> : <Rock x={230} y={164} s={0.6} />}
          </G>
        ),
      };
    }
    case 5: // Waldhütte: prva zaštitna kuća u šumi
    case 8: { // Waldhütte (druga), usred šume
      const second = n === 8;
      const hx = second ? 120 : 214;
      return {
        sky: SKY_WOOD,
        far: <G>{pines(second ? 81 : 51, -10, 370, 116, 14, 0.8, 1.1, P.pineFar)}</G>,
        mid: <G>{pines(second ? 82 : 52, -10, 370, 138, 10, 1, 1.3, P.pineLight)}</G>,
        front: (
          <G>
            <Path d="M0,170 L0,148 C120,140 240,142 360,148 L360,170 Z" fill={P.meadow} />
            <Trailway d={second ? 'M200,172 C186,162 140,160 122,152' : 'M150,172 C166,162 196,160 214,152'} />
            <WoodHut x={hx} y={152} s={1.35} />
            <Pine x={second ? 300 : 30} y={170} s={1.8} c={P.pineDark} />
            <Pine x={second ? 340 : 70} y={168} s={1.3} c={P.pine} />
            <Pine x={second ? 20 : 330} y={170} s={1.6} c={P.pine} />
            <Bush x={second ? 168 : 262} y={156} s={0.7} />
            {flowers(second ? 83 : 53, 0, 360, 156, 168, 8, [P.flowerW, P.flowerY])}
          </G>
        ),
      };
    }
    case 6: // Lichtung: sunčan proplanak u šumi
      return {
        sky: SKY_SUN,
        far: (
          <G>
            <Sun x={180} y={62} r={20} c="#FFE9A6" rays />
            {pines(61, -10, 110, 118, 5, 0.9, 1.1, P.pineFar)}
            {pines(62, 250, 370, 118, 5, 0.9, 1.1, P.pineFar)}
          </G>
        ),
        mid: (
          <G>
            <Path d="M150,40 L210,40 L250,150 L110,150 Z" fill="#FFFFFF" opacity={0.18} />
            <Tree x={40} y={146} s={1.2} />
            <Tree x={92} y={140} s={0.9} c={P.leafDark} c2={P.pine} />
            <Tree x={276} y={140} s={0.95} c={P.leafDark} c2={P.pine} />
            <Tree x={324} y={146} s={1.25} />
          </G>
        ),
        front: (
          <G>
            <Path d="M0,170 L0,144 C110,134 250,134 360,144 L360,170 Z" fill={P.meadowLight} />
            <Trailway d="M170,172 C176,160 196,152 204,144" />
            {flowers(63, 20, 340, 146, 168, 34)}
            <Pine x={10} y={172} s={1.6} c={P.pineDark} />
            <Pine x={352} y={172} s={1.6} c={P.pineDark} />
          </G>
        ),
      };
    case 9: // Alm: visoka planinska livada, šuma se otvara
    case 12: { // Alm (druga), mirna stanica
      const second = n === 12;
      return {
        sky: SKY,
        far: <G>{clouds(second ? 200 : 60, second ? 40 : 250)}<Ridge pts={FAR_MID} fill={P.far} capBelow={80} /></G>,
        mid: (
          <G>
            <Path d={second ? 'M0,104 C100,108 220,124 360,118 L360,170 L0,170 Z' : 'M0,120 C120,122 240,106 360,102 L360,170 L0,170 Z'} fill={P.hill2} />
            <WoodHut x={second ? 92 : 262} y={second ? 114 : 112} s={0.55} />
            {pines(second ? 121 : 91, second ? 290 : 0, second ? 360 : 70, 118, 4, 0.4, 0.55, P.pineLight)}
          </G>
        ),
        front: (
          <G>
            <Path d="M0,170 L0,136 C120,128 240,132 360,138 L360,170 Z" fill={P.meadowLight} />
            <Trailway d={second ? 'M220,172 C200,158 150,150 110,140' : 'M120,172 C150,158 214,150 250,140'} />
            {flowers(second ? 122 : 92, 0, 360, 140, 168, 40)}
            <Path d="M24,150 L24,138 M44,152 L44,140 M64,154 L64,142 M20,142 L68,147" stroke={P.woodDark} strokeWidth={2.2} strokeLinecap="round" opacity={second ? 0 : 0.8} />
          </G>
        ),
      };
    }
    case 10: // Berghang: staza se penje uz zeleni obronak
    case 13: { // Berghang (drugi, strmiji)
      const second = n === 13;
      return {
        sky: SKY,
        far: <G>{clouds(second ? 260 : 40, 170)}<Ridge pts={FAR_HIGH} fill={P.farHigh} capBelow={60} /></G>,
        mid: (
          <G>
            <Path d={second ? 'M0,66 L360,140 L360,170 L0,170 Z' : 'M0,148 L360,80 L360,170 L0,170 Z'} fill={P.hill2} />
            {second
              ? <G>{pines(131, 0, 120, 100, 4, 0.45, 0.6, P.pine)}</G>
              : <G>{pines(101, 250, 360, 116, 4, 0.45, 0.6, P.pine)}</G>}
          </G>
        ),
        front: (
          <G>
            <Trailway d={second
              ? 'M300,172 L190,150 L250,136 L130,116 L170,102 L60,84'
              : 'M60,172 L170,150 L110,136 L230,118 L190,106 L310,90'} />
            {rocks(second ? 132 : 102, second ? 10 : 230, second ? 120 : 350, 160, 170, 3, 0.6, 0.9)}
            <Pine x={second ? 336 : 22} y={172} s={1.3} c={P.pineDark} />
            {flowers(second ? 133 : 103, second ? 200 : 0, second ? 360 : 160, 152, 168, 10)}
          </G>
        ),
      };
    }
    case 11: // Aussichtspunkt: povišeno mjesto s pogledom na pređeni put
      return {
        sky: SKY,
        far: <G>{clouds(170, 300)}<Ridge pts={FAR_MID} fill={P.far} capBelow={80} /></G>,
        mid: (
          <G>
            <Path d="M0,130 C80,120 200,128 360,118 L360,170 L0,170 Z" fill={P.hill} />
            <Path d="M150,170 C180,150 250,140 330,128" stroke={P.water} strokeWidth={4} fill="none" strokeLinecap="round" />
            {pines(111, 220, 360, 128, 6, 0.3, 0.42, P.pineLight)}
          </G>
        ),
        front: (
          <G>
            <Path d="M0,170 L0,126 L46,120 L110,124 L160,138 L196,170 Z" fill={P.rock} />
            <Path d="M0,130 L46,123 L110,127 L140,134 L110,132 L46,128 L0,134 Z" fill={P.hill2} />
            <Bench x={78} y={128} s={1.05} />
            <Pine x={20} y={126} s={0.95} c={P.pine} />
            <Path d="M160,138 L196,170 L170,170 L146,146 Z" fill={P.rockDark} />
          </G>
        ),
      };
    case 14: // Felsweg: uski kameniti put
      return {
        sky: SKY_HIGH,
        far: <G><Ridge pts={FAR_HIGH} fill={P.farHigh} capBelow={60} /></G>,
        mid: <G><Ridge pts={[[0, 120], [60, 100], [120, 116], [190, 92], [250, 112], [300, 96], [360, 108]]} fill={P.midRock} /></G>,
        front: (
          <G>
            <Path d="M0,170 L0,146 C80,140 160,146 230,150 L230,170 Z" fill="#C7D3B6" />
            <Path d="M226,170 L238,96 L272,70 L304,84 L330,58 L360,66 L360,170 Z" fill={P.rockDark} />
            <Path d="M238,96 L272,70 L280,100 L252,130 Z" fill={P.rock} />
            <Trailway d="M130,172 C160,160 200,152 234,132" c="#EDE5D3" />
            {rocks(141, 0, 200, 150, 170, 6, 0.6, 1.1)}
            <Pine x={30} y={152} s={0.7} c={P.pine} />
          </G>
        ),
      };
    case 15: // Gebirgshütte: prva kuća u stjenovitom gorju
    case 17: { // Gebirgshütte (posljednja pred vrh)
      const second = n === 17;
      return {
        sky: SKY_HIGH,
        far: <G>{clouds(second ? 40 : 230, 140)}<Ridge pts={FAR_HIGH} fill={P.farHigh} capBelow={66} capFrac={second ? 0.42 : 0.32} /></G>,
        mid: <G><Ridge pts={[[0, 126], [70, 104], [140, 120], [210, 98], [280, 118], [360, 100]]} fill={P.midRock} capBelow={second ? 106 : 0} /></G>,
        front: (
          <G>
            <Path d="M0,170 L0,148 C110,138 250,140 360,148 L360,170 Z" fill={second ? P.snowField : '#CAD6BC'} />
            <Trailway d={second ? 'M120,172 C150,162 214,158 246,150' : 'M240,172 C210,160 160,156 136,148'} c={second ? '#F4F1EA' : P.path} />
            <StoneHut x={second ? 260 : 130} y={150} s={1.3} />
            {rocks(second ? 171 : 151, second ? 0 : 200, second ? 170 : 360, 152, 170, 5, 0.6, 1)}
          </G>
        ),
      };
    }
    case 16: // Hochgebirge: visoke planine, gole stijene, snježni vrhovi
      return {
        sky: SKY_HIGH,
        far: <G><Ridge pts={FAR_HIGH} fill={P.farHigh} capBelow={70} capFrac={0.45} /></G>,
        mid: <G><Ridge pts={[[0, 110], [60, 70], [120, 104], [190, 54], [250, 96], [310, 66], [360, 92]]} fill={P.midRock} capBelow={80} capFrac={0.42} /></G>,
        front: (
          <G>
            <Path d="M0,170 L0,140 C100,130 240,134 360,142 L360,170 Z" fill={P.snowField} />
            <Trailway d="M150,172 C170,160 196,152 220,140" c="#E3E9EE" />
            {rocks(161, 0, 360, 148, 170, 7, 0.6, 1.1)}
          </G>
        ),
      };
    case 18: // Gipfelpfad: posljednji uski put, vrh se vidi
      return {
        sky: SKY_HIGH,
        far: <G>{clouds(30, 130)}<Ridge pts={[[0, 110], [50, 84], [110, 104], [170, 78], [230, 100], [360, 96]]} fill={P.far} capBelow={90} /></G>,
        mid: <G><Ridge pts={[[0, 150], [120, 126], [220, 96], [290, 46], [322, 62], [360, 78]]} fill="#A8C3B4" capBelow={60} capFrac={0.34} /></G>,
        front: (
          <G>
            <Trailway d="M40,172 C90,158 150,140 200,118 C240,100 270,76 288,54" />
            {rocks(181, 0, 160, 156, 170, 4, 0.6, 1)}
            <Path d="M0,170 L0,160 C60,154 120,160 180,170 Z" fill="#B9CFAE" />
          </G>
        ),
      };
    case 19: // Letzter Aufstieg: posljednja strma dionica pred cilj
      return {
        sky: SKY_HIGH,
        far: <G>{clouds(20, 110)}<Ridge pts={[[0, 120], [60, 100], [130, 116], [360, 110]]} fill={P.far} /></G>,
        mid: <G><Ridge pts={[[0, 170], [140, 130], [250, 70], [312, 24], [340, 34], [360, 42]]} fill={P.midRock} capBelow={50} capFrac={0.4} /></G>,
        front: (
          <G>
            <Trailway d="M130,172 L150,160 L182,146 L210,128 L236,110 L258,92 L278,74 L294,58" c="#EDE5D3" />
            {[[150, 160], [182, 146], [210, 128], [236, 110], [258, 92], [278, 74]].map(([x, y], i) => (
              <Rect key={i} x={x - 8} y={y - 1} width={16} height={4} rx={1.5} fill={P.rockDark} />
            ))}
            {rocks(191, 180, 360, 140, 170, 5, 0.7, 1.2)}
            <Path d="M0,170 L0,158 C60,150 120,158 160,170 Z" fill="#C2D3B6" />
          </G>
        ),
      };
    case 20: // Zum Gipfel: snježni greben, vrh tik iznad, staza u cik-cak (zastava je tek na etapi 21)
      return {
        sky: SKY_HIGH,
        far: <G>{clouds(25, 120)}<Ridge pts={[[0, 118], [70, 104], [150, 118], [360, 112]]} fill={P.farHigh} capBelow={108} capFrac={0.4} /></G>,
        mid: (
          <G>
            <Path d="M40,170 L200,40 L360,150 L360,170 Z" fill={P.midRock} />
            <Path d="M200,40 L360,150 L300,170 L214,74 Z" fill="#97A9B2" />
            <Path d="M172,63 L200,40 L232,64 L218,60 L204,72 L188,58 Z" fill={P.snow} />
          </G>
        ),
        front: (
          <G>
            <Trailway d="M110,172 L170,156 L130,140 L196,122 L160,104 L214,88" c="#EDE5D3" />
            {rocks(201, 220, 360, 140, 170, 5, 0.7, 1.2)}
            <Ellipse cx={60} cy={166} rx={120} ry={10} fill="#FFFFFF" opacity={0.8} />
          </G>
        ),
      };
    default: // 21 Gipfelstürmer: najviša tačka puta, more oblaka, zora
      return {
        sky: SKY_DAWN,
        far: (
          <G>
            <Sun x={70} y={96} r={18} c="#FFE2B0" rays />
            <Ridge pts={[[0, 120], [50, 96], [90, 116], [300, 116], [330, 92], [360, 110]]} fill={P.farHigh} capBelow={100} capFrac={0.4} />
            <Ellipse cx={60} cy={124} rx={90} ry={12} fill="#FFFFFF" opacity={0.9} />
            <Ellipse cx={300} cy={126} rx={100} ry={12} fill="#FFFFFF" opacity={0.9} />
          </G>
        ),
        mid: (
          <G>
            <Path d="M80,170 L186,58 L292,170 Z" fill={P.midRock} />
            <Path d="M186,58 L292,170 L236,170 L196,96 Z" fill="#97A9B2" />
            <Path d="M160,86 L186,58 L212,86 L200,80 L188,92 L174,80 Z" fill={P.snow} />
          </G>
        ),
        front: (
          <G>
            <Rect x={184} y={30} width={3.5} height={30} rx={1.5} fill={P.woodDark} />
            <Path d="M187.5,32 L210,32 L204,40 L210,48 L187.5,48 Z" fill={P.green} />
            <Ellipse cx={180} cy={164} rx={200} ry={14} fill="#FFFFFF" opacity={0.85} />
            <Cloud x={20} y={150} s={1.1} o={0.95} />
            <Cloud x={300} y={152} s={1.2} o={0.95} />
          </G>
        ),
      };
  }
}
