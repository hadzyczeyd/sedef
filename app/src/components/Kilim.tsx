import { memo } from 'react';
import Svg, { Circle, Defs, G, Path, Pattern, RadialGradient, Stop } from 'react-native-svg';

/**
 * Bordura s motivom bosanskog ćilima — mustra koju je dao autor (8.12.2026.):
 *   četiri kuke na uglovima, nazubljeno tijelo (zvijezda), u sredini krem romb s tamnom nazubljenom zvijezdom.
 * Precrtano kao vektor (koordinate originalne slike, viewBox 207 233 1518 1387) i ponovljeno u traci.
 * `opacity` cijele trake: na ekranu učenja 0,05–0,08 (samo nagovještaj), na karticama jače.
 */
const VB = { x: 207, y: 233, w: 1518, h: 1387 };

const poly = (pts: number[][]) => `M${pts.map(([x, y]) => `${x},${y}`).join(' L')} Z`;
/** ogledalo lijevo-desno i gore-dolje oko središta motiva */
const mx = (pts: number[][]) => pts.map(([x, y]) => [1932 - x, y]);
const my = (pts: number[][]) => pts.map(([x, y]) => [x, 1853 - y]);

// kuka gore lijevo; ostale tri su njena ogledala
const HOOK = [[492, 233], [665, 378], [665, 432], [490, 548], [489, 397], [337, 503], [337, 610], [590, 787], [590, 926], [490, 926], [207, 700], [207, 437]];
const HOOKS = [HOOK, mx(HOOK), my(HOOK), mx(my(HOOK))].map(poly).join(' ');

// tijelo: gornja ivica s lijeva na desno, donja je ista okrenuta za 180°
const TOP = [[573, 775], [578, 547], [737, 651], [742, 440], [886, 549], [913, 275], [1020, 325], [1048, 549], [1192, 440], [1197, 653], [1358, 547], [1361, 776]];
const BODY = poly([[490, 926], ...TOP, [1442, 926], ...TOP.map(([x, y]) => [1932 - x, 1853 - y])]);

const DIAMOND = poly([[536, 926], [966, 610], [1396, 926], [966, 1243]]);
const STAR = poly([
  [680, 882], [742, 906], [746, 838], [828, 885], [836, 775], [912, 836], [969, 718], [1026, 840], [1102, 779], [1106, 887], [1191, 838], [1192, 904],
  [1257, 882], [1258, 983], [1193, 955], [1189, 1020], [1106, 968], [1103, 1070], [1020, 1010], [968, 1140], [919, 1010], [836, 1073], [834, 971],
  [749, 1024], [746, 957], [680, 987],
]);

const H = 24; // visina trake
const GAP = 8; // razmak između motiva

export const Kilim = memo(function Kilim({ width, opacity = 0.07, colors, height = H }: {
  width: number; opacity?: number; height?: number;
  /** [kuke, tijelo, romb, zvijezda]; standardno boje s uzorka (bordo, krem, tamnosmeđa) */
  colors?: [string, string, string, string];
  /** (zadržano radi kompatibilnosti; motiv je simetričan) */
  flip?: boolean;
}) {
  const [hook, body, diamond, star] = colors ?? ['#7C5353', '#723F3F', '#FDF1DA', '#4A3632'];
  const w = Math.max(1, Math.ceil(width));
  const s = height / VB.h;
  const unit = VB.w * s + GAP;
  const n = Math.ceil(w / unit) + 1;
  const offset = (w - n * unit + GAP) / 2; // centrirano
  return (
    <Svg width={w} height={height} opacity={opacity} pointerEvents="none">
      {Array.from({ length: n }, (_, i) => (
        <G key={i} transform={`translate(${offset + i * unit},0) scale(${s}) translate(${-VB.x},${-VB.y})`}>
          <Path d={HOOKS} fill={hook} />
          <Path d={BODY} fill={body} />
          <Path d={DIAMOND} fill={diamond} />
          <Path d={STAR} fill={star} />
        </G>
      ))}
    </Svg>
  );
});

/** Jedan motiv ćilima u kvadratu `size` (čvor riječi na stazi). */
export const KilimMotif = memo(function KilimMotif({ size, colors }: { size: number; colors: [string, string, string, string] }) {
  const pad = VB.w * 0.04;
  return (
    <Svg width={size} height={size} viewBox={`${VB.x - pad} ${VB.y + (VB.h - VB.w) / 2 - pad} ${VB.w + 2 * pad} ${VB.w + 2 * pad}`} pointerEvents="none">
      <Path d={HOOKS} fill={colors[0]} />
      <Path d={BODY} fill={colors[1]} />
      <Path d={DIAMOND} fill={colors[2]} />
      <Path d={STAR} fill={colors[3]} />
    </Svg>
  );
});

/**
 * Krug riječi na stazi kao komad ćilima s mape putovanja (varijanta A): boja predjela regije
 * i preko nje sitna mustra (smeđa, krem, crvena) na 30 %; nepređena riječ = blijedi papir s mustrom.
 */
export const KilimDisc = memo(function KilimDisc({ size, base, pale }: { size: number; base: [string, string]; pale?: boolean }) {
  const id = `kd${pale ? 'p' : base[0].slice(1) + base[1].slice(1)}`;
  const tw = 20, s = tw / 1600, th = 1470 * s;
  const c = pale ? ['#B9A783', '#B9A783', '#E2D5B6', '#B9A783'] : ['#3A2A22', '#2E2222', '#F7EAD3', '#C3102F'];
  const r = size / 2;
  return (
    <Svg width={size} height={size} pointerEvents="none">
      <Defs>
        <Pattern id={`${id}m`} patternUnits="userSpaceOnUse" x={(size % tw) / 2 - tw / 2} y={(size % th) / 2 - th / 2} width={tw} height={th}>
          <G opacity={pale ? 0.3 : 0.32} transform={`scale(${s}) translate(${248 - VB.x},${275 - VB.y})`}>
            <Path d={HOOKS} fill={c[0]} />
            <Path d={BODY} fill={c[1]} />
            <Path d={DIAMOND} fill={c[2]} />
            <Path d={STAR} fill={c[3]} />
          </G>
        </Pattern>
        <RadialGradient id={`${id}g`} cx="50%" cy="45%" r="60%">
          <Stop offset="0" stopColor={pale ? '#EADFC6' : base[0]} />
          <Stop offset="1" stopColor={pale ? '#E2D5B6' : base[1]} />
        </RadialGradient>
      </Defs>
      <Circle cx={r} cy={r} r={r} fill={`url(#${id}g)`} />
      <Circle cx={r} cy={r} r={r} fill={`url(#${id}m)`} />
    </Svg>
  );
});

/** Samo romb sa zvijezdom iz sredine ćilima (čvor riječi na stazi). */
export const KilimDiamond = memo(function KilimDiamond({ size, fill, star }: { size: number; fill: string; star: string }) {
  return (
    <Svg width={size} height={size} viewBox="516 590 900 673" pointerEvents="none">
      <Path d={DIAMOND} fill={fill} />
      <Path d={STAR} fill={star} />
    </Svg>
  );
});

export const KILIM_H = H;
/** oblici motiva (za pločicu mustre na mapi putovanja) */
export const KILIM_SHAPES = { VB, HOOKS, BODY, DIAMOND, STAR };
