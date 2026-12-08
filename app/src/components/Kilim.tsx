import { memo } from 'react';
import Svg, { G, Path, Rect } from 'react-native-svg';

/**
 * Bordura s motivom bosanskog ćilima (vlastita mustra, nacrtana za ovu aplikaciju):
 *   stepenasti romb („đulić“) s okom u sredini, između rombova kukasti krst („kuke“),
 *   gore i dolje nazubljena ivica („zupci“). Raster 2 px, kao tkanje.
 * `opacity` cijele trake: na ekranu učenja 0,05–0,08 (samo nagovještaj), na karticama jače.
 */
const UNIT = 36; // širina jednog motiva
const H = 22; // visina trake

/** stepenasti romb oko (cx, cy): poluprečnik r, korak s */
function stepDiamond(cx: number, cy: number, r: number, s = 2) {
  // red po red (kao tkanje): najuži red gore i dolje, najširi u sredini
  const n = Math.max(1, Math.round(r / s));
  let d = '';
  for (let j = -n; j < n; j++) {
    const hw = (n - Math.abs(j + 0.5) + 0.5) * s;
    d += `M${cx - hw},${cy + j * s} h${2 * hw} v${s} h${-2 * hw} Z `;
  }
  return d;
}

/** kukasti krst: mali krst s kukama na krajevima */
function hookCross(cx: number, cy: number) {
  return [
    `M${cx - 1},${cy - 6} h2 v12 h-2 Z`, `M${cx - 6},${cy - 1} h12 v2 h-12 Z`,
    `M${cx + 1},${cy - 6} h2 v2 h-2 Z`, `M${cx - 3},${cy + 4} h2 v2 h-2 Z`,
    `M${cx + 4},${cy + 1} h2 v2 h-2 Z`, `M${cx - 6},${cy - 3} h2 v2 h-2 Z`,
  ].join(' ');
}

/** nazubljena ivica (trouglovi) na visini y, prema dolje (dir 1) ili gore (dir -1) */
function teeth(width: number, y: number, dir: 1 | -1) {
  let d = '';
  for (let x = 0; x < width; x += 6) d += `M${x},${y} l3,${3 * dir} l3,${-3 * dir} Z `;
  return d;
}

export const Kilim = memo(function Kilim({ width, opacity = 0.07, flip, colors }: {
  width: number; opacity?: number;
  /** okreni zupce (za donju ivicu ekrana) */
  flip?: boolean;
  /** [osnova romba, oko, krst i zupci]; standardno: crvena, zlatna, smaragdna (boje ćilima) */
  colors?: [string, string, string];
}) {
  const [red, gold, green] = colors ?? ['#8E2A22', '#C89D46', '#165B43'];
  const w = Math.max(1, Math.ceil(width));
  const units = Math.ceil(w / UNIT) + 1;
  const cy = H / 2;
  return (
    <Svg width={w} height={H} opacity={opacity} pointerEvents="none" style={flip ? { transform: [{ scaleY: -1 }] } : undefined}>
      <Rect x={0} y={0} width={w} height={1.5} fill={green} />
      <Path d={teeth(w, 1.5, 1)} fill={green} />
      <Rect x={0} y={H - 1.5} width={w} height={1.5} fill={green} />
      {Array.from({ length: units }, (_, i) => {
        const x = i * UNIT + UNIT / 2;
        return (
          <G key={i}>
            <Path d={stepDiamond(x, cy + 1, 6)} fill={red} />
            <Path d={stepDiamond(x, cy + 1, 3)} fill={gold} />
            <Rect x={x - 1} y={cy} width={2} height={2} fill={red} />
            <Path d={hookCross(x + UNIT / 2, cy + 1)} fill={green} />
          </G>
        );
      })}
    </Svg>
  );
});

export const KILIM_H = H;
