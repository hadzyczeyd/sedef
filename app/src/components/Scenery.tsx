/**
 * Puteljak na početnom ekranu: traka pijeska kroz krugove riječi, preko nje tačkice — pređeni dio u boji etape.
 * (Alpski pejzaž iz njemačke verzije uklonjen 8.12.2026.; ćilim-mustra je u krugovima riječi, vidi KilimDisc.)
 */
import { StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { C, type LevelColor } from '@/theme';

/** boja pijeska puteljka */
const SAND = '#F1E1B9';

/** Vijugava staza kroz čvorove (završeni dio u boji etape). */
export function Trail({ xs, row, cy, width, doneUpTo, color, unlocked }: {
  xs: number[]; row: number; cy: number; width: number; doneUpTo: number; color: LevelColor; unlocked: boolean;
}) {
  const pts = xs.map((x, i) => [x, i * row + cy] as const);
  const seg = (from: number, to: number) => {
    if (to <= from) return '';
    let d = `M${pts[from][0]},${pts[from][1]}`;
    for (let i = from; i < to; i++) {
      const [x0, y0] = pts[i]; const [x1, y1] = pts[i + 1];
      d += ` C${x0},${y0 + row * 0.5} ${x1},${y1 - row * 0.5} ${x1},${y1}`;
    }
    return d;
  };
  const last = pts.length - 1;
  const done = Math.max(0, Math.min(doneUpTo, last));
  return (
    <Svg width={width} height={pts.length * row} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path d={seg(0, last)} stroke={unlocked ? SAND : C.locked} strokeWidth={22} strokeLinecap="round" fill="none" opacity={0.95} />
      <Path d={seg(0, last)} stroke={C.lockedDark} strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" fill="none" />
      {done > 0 && <Path d={seg(0, done)} stroke={color.main} strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" fill="none" />}
    </Svg>
  );
}
