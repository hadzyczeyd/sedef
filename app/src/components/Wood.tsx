import { memo, useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import { PAL } from '@/theme';

/**
 * Pozadina „Moje sehare“: tamno rezbareno drvo (po uzoru na konjički drvorez — rozete u kvadratnim poljima,
 * pleter između njih), s blagim svjetlom u sredini gore, gdje stoji trofej. Sve vektorski, bez slika.
 */
export const WoodBackdrop = memo(function WoodBackdrop({ width, height, lightY = 0.2 }: { width: number; height: number; /** visina svjetla (udio ekrana) */ lightY?: number }) {
  const w = Math.max(1, width); const h = Math.max(1, height);
  const cell = 72;
  const cols = Math.ceil(w / cell) + 1; const rows = Math.ceil(h / cell) + 1;
  const grain = useMemo(() => Array.from({ length: Math.ceil(w / 9) }, (_, i) => ({ x: i * 9 + ((i * 37) % 5), o: 0.05 + ((i * 13) % 7) / 100 })), [w]);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Svg width={w} height={h}>
        <Defs>
          <LinearGradient id="wood" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={PAL.wood} />
            <Stop offset="1" stopColor={PAL.woodDark} />
          </LinearGradient>
          <RadialGradient id="light" cx="50%" cy={`${lightY * 100}%`} rx="65%" ry="38%">
            <Stop offset="0" stopColor="#F3D9A4" stopOpacity="0.42" />
            <Stop offset="0.5" stopColor="#C89D46" stopOpacity="0.12" />
            <Stop offset="1" stopColor="#000000" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={w} height={h} fill="url(#wood)" />
        {/* godovi drveta */}
        {grain.map((g, i) => <Line key={i} x1={g.x} y1={0} x2={g.x + 6} y2={h} stroke="#000" strokeWidth={1} opacity={g.o} />)}
        {/* rezbarija: kvadratna polja s rozetom (svijetla ivica gore-lijevo, tamna dolje-desno = dubina reza) */}
        {Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => {
          const x = c * cell; const y = r * cell; const cx = x + cell / 2; const cy = y + cell / 2;
          return (
            <G key={`${r}-${c}`} opacity={0.55}>
              <Rect x={x + 3} y={y + 3} width={cell - 6} height={cell - 6} fill="none" stroke={PAL.woodHi} strokeWidth={1.5} opacity={0.35} />
              <Rect x={x + 5} y={y + 5} width={cell - 8} height={cell - 8} fill="none" stroke="#000" strokeWidth={1.5} opacity={0.35} />
              <Rosette cx={cx} cy={cy} r={cell * 0.34} />
              {/* pleter na uglovima polja */}
              <Path d={`M${x},${y + 10} L${x + 10},${y} M${x + cell - 10},${y} L${x + cell},${y + 10}`} stroke={PAL.woodHi} strokeWidth={2} opacity={0.4} />
            </G>
          );
        }))}
        {/* blago svjetlo u sredini (trofej) */}
        <Rect x={0} y={0} width={w} height={h} fill="url(#light)" />
      </Svg>
    </View>
  );
});

/** rozeta s 8 latica i krugom u sredini (rezbarija) */
function Rosette({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const petals = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const x = cx + Math.cos(a) * r; const y = cy + Math.sin(a) * r;
    const lx = cx + Math.cos(a + 0.35) * r * 0.45; const ly = cy + Math.sin(a + 0.35) * r * 0.45;
    const rx = cx + Math.cos(a - 0.35) * r * 0.45; const ry = cy + Math.sin(a - 0.35) * r * 0.45;
    return `M${cx},${cy} Q${lx},${ly} ${x},${y} Q${rx},${ry} ${cx},${cy} Z`;
  }).join(' ');
  return (
    <G>
      <Path d={petals} fill="#000" opacity={0.28} transform={`translate(1.5,1.5)`} />
      <Path d={petals} fill={PAL.woodHi} opacity={0.45} />
      <Circle cx={cx} cy={cy} r={r * 0.18} fill={PAL.woodDark} stroke={PAL.woodHi} strokeWidth={1.2} />
      <Circle cx={cx} cy={cy} r={r * 1.05} fill="none" stroke={PAL.woodHi} strokeWidth={1.2} opacity={0.5} />
    </G>
  );
}
