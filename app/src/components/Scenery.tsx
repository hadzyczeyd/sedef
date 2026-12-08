/**
 * Pejzaž (SVG) s parallax efektom:
 * - HomeBackdrop: fiksna pozadina početnog ekrana (oblaci, daleki vrhovi) koja se pri skrolu sporo pomjera
 * - LevelScene: ilustracija svake etape (EtappeArt.tsx), daleki slojevi se pomjeraju sporije od prednjeg
 * - Trail: staza od pijeska kroz čvorove + ukrasi predjela sa strane (borovi, cvijeće, kamenje, snijeg)
 * Predio, simbol i boja svake etape su u theme.ts (lista „20 Etappen – Quran-Wortwanderung“).
 */
import { LinearGradient as Gradient } from 'expo-linear-gradient';
import { useMemo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { tr } from '@/lib/i18n';
import { C, type Land, type LevelColor } from '@/theme';

import { ART_H, ART_W, Bush, P, Pine, Rock, Tree, artOf } from './EtappeArt';

/** Deterministički "slučajni" brojevi da isti nivo uvijek ima iste vrhove. */
function rng(seed: number) {
  let a = seed * 9301 + 49297;
  return () => {
    a = (a * 1103515245 + 12345) % 2147483648;
    return a / 2147483648;
  };
}

interface Peak { x: number; y: number; w: number }
function peaks(seed: number, width: number, height: number, count: number, minH: number, maxH: number): Peak[] {
  const r = rng(seed);
  const out: Peak[] = [];
  for (let i = 0; i < count; i++) {
    const x = (width / (count - 1)) * i + (r() - 0.5) * (width / count) * 0.8;
    const y = height - (minH + r() * (maxH - minH));
    out.push({ x, y, w: (width / count) * (0.9 + r() * 0.7) });
  }
  return out;
}
/** Planinski greben kao jedna linija kroz vrhove i doline. */
function ridgePath(ps: Peak[], width: number, height: number) {
  const pts = [...ps].sort((a, b) => a.x - b.x);
  let d = `M0,${height} L0,${pts[0].y + (height - pts[0].y) * 0.5}`;
  pts.forEach((p, i) => {
    const prev = pts[i - 1];
    if (prev) {
      const vx = (prev.x + p.x) / 2;
      const vy = Math.max(prev.y, p.y) + (height - Math.max(prev.y, p.y)) * 0.45;
      d += ` L${vx},${vy}`;
    }
    d += ` L${p.x},${p.y}`;
  });
  d += ` L${width},${pts[pts.length - 1].y + (height - pts[pts.length - 1].y) * 0.5} L${width},${height} Z`;
  return d;
}
/** Snježna kapa na vrhu. */
function capPath(p: Peak, height: number) {
  const h = (height - p.y) * 0.22;
  const w = p.w * 0.16;
  return `M${p.x - w},${p.y + h} L${p.x},${p.y} L${p.x + w},${p.y + h} L${p.x + w * 0.45},${p.y + h * 0.7} L${p.x},${p.y + h * 1.05} L${p.x - w * 0.4},${p.y + h * 0.72} Z`;
}
function pine(x: number, y: number, s: number) {
  return `M${x},${y - 30 * s} L${x + 9 * s},${y - 14 * s} L${x + 5 * s},${y - 14 * s} L${x + 12 * s},${y} L${x - 12 * s},${y} L${x - 5 * s},${y - 14 * s} L${x - 9 * s},${y - 14 * s} Z`;
}

/** Sloj planina; `snow` dodaje snježne kape, `trees` borove, `flowers` cvijeće, `rocks` kamenje u prvom planu. */
function MountainLayer({ seed, width, height, fill, count, minH, maxH, snow, trees, treeFill, flowers, rocks }: {
  seed: number; width: number; height: number; fill: string; count: number; minH: number; maxH: number;
  snow?: boolean; trees?: boolean; treeFill?: string; flowers?: boolean; rocks?: boolean;
}) {
  const ps = useMemo(() => peaks(seed, width, height, count, minH, maxH), [seed, width, height, count, minH, maxH]);
  // položaji drveća/cvijeća/kamenja se računaju jednom (ranije su se mijenjali pri svakom iscrtavanju, pa je drveće "skakalo")
  const deco = useMemo(() => {
    const r = rng(seed + 7);
    return {
      pines: Array.from({ length: 9 }, (_, i) => pine((width / 9) * i + r() * 20, height + 2, 0.9 + r() * 0.6)),
      flowers: Array.from({ length: 16 }, (_, i) => ({ x: (width / 16) * i + r() * 14, y: height - 5 - r() * 16, c: i % 3 === 0 ? '#F4D06F' : '#FFFFFF' })),
      rocks: Array.from({ length: 6 }, (_, i) => {
        const x = (width / 6) * i + r() * 30; const w = 14 + r() * 16; const h = 8 + r() * 12;
        return `M${x - w},${height + 1} L${x - w * 0.6},${height - h * 0.7} L${x - w * 0.1},${height - h} L${x + w * 0.5},${height - h * 0.6} L${x + w},${height + 1} Z`;
      }),
    };
  }, [seed, width, height]);
  return (
    <Svg width={width} height={height}>
      <Path d={ridgePath(ps, width, height)} fill={fill} />
      {snow && ps.map((p, i) => <Path key={i} d={capPath(p, height)} fill="#FFFFFF" opacity={0.92} />)}
      {trees && deco.pines.map((d, i) => <Path key={i} d={d} fill={treeFill ?? fill} />)}
      {rocks && deco.rocks.map((d, i) => <Path key={i} d={d} fill={treeFill ?? fill} opacity={0.8} />)}
      {flowers && deco.flowers.map((f, i) => <Circle key={i} cx={f.x} cy={f.y} r={2.2} fill={f.c} opacity={0.9} />)}
    </Svg>
  );
}

/** Razglednica nivoa s parallaxom: dalji slojevi se pri skrolu pomjeraju manje od bližih. */
export function LevelScene({ n, name, unlocked, scrollY, baseY, vh, width }: {
  n: number; name: string; unlocked: boolean;
  scrollY: SharedValue<number>; baseY: SharedValue<number>; vh: number; width: number;
}) {
  const H = 170;
  const art = useMemo(() => artOf(n), [n]);
  const layer = (amp: number) => () => {
    'worklet';
    const rel = baseY.get() - scrollY.get() - vh * 0.45;
    return { transform: [{ translateY: interpolate(rel, [-vh, vh], [-amp, amp], 'clamp') }] };
  };
  const far = useAnimatedStyle(layer(9));
  const mid = useAnimatedStyle(layer(5));
  const w = Math.max(1, width);
  const svg = (children: ReactNode) => (
    <Svg width={w} height={H} viewBox={`0 0 ${ART_W} ${ART_H}`} preserveAspectRatio="xMidYMax slice">{children}</Svg>
  );
  return (
    <View style={[s.scene, { height: H }]} accessibilityRole="header" accessibilityLabel={`${tr('Level {n}', { n })}, ${name}${unlocked ? '' : `, ${tr('locked')}`}`}>
      <Gradient colors={art.sky} style={StyleSheet.absoluteFill} />
      {/* daleki slojevi se pri skrolu lagano pomjeraju (parallax), prednji plan miruje */}
      <Animated.View style={[StyleSheet.absoluteFill, far]}>{svg(art.far)}</Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, mid]}>{svg(art.mid)}</Animated.View>
      <View style={StyleSheet.absoluteFill} pointerEvents="none">{svg(art.front)}</View>
      {/* zaključana etapa: ista slika, prekrivena svijetlom maglom */}
      {unlocked ? null : <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(243,246,249,0.62)' }]} pointerEvents="none" />}
      {/* naziv, broj riječi i visina su na drvenoj tabli ispod slike (ne dvaput) */}
    </View>
  );
}

/**
 * Nježna verzija pejzaža etape `n` u dnu ekrana (lekcija, odmorište, ponavljanje):
 * isti crtež kao na stazi (šuma, Alm, stijene …), bez neba i prozirniji, da tekst ostane čitljiv.
 */
export function EtappeBackdrop({ n, width, height = 220, opacity = 0.38 }: { n: number; width: number; height?: number; opacity?: number }) {
  const art = useMemo(() => artOf(n), [n]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height, opacity }}>
      <Svg width={Math.max(1, width)} height={height} viewBox={`0 0 ${ART_W} ${ART_H}`} preserveAspectRatio="xMidYMax slice">
        {art.far}
        {art.mid}
        {art.front}
      </Svg>
    </View>
  );
}

/** Fiksna pozadina početnog ekrana: sunce, oblaci i daleki vrhovi koji se pri penjanju (skrolu) polako spuštaju. */
export function HomeBackdrop({ scrollY, color, width, height }: { scrollY: SharedValue<number>; color: LevelColor; width: number; height: number }) {
  const sink = useAnimatedStyle(() => ({ transform: [{ translateY: Math.min(scrollY.get() * 0.05, 160) }] }));
  const sinkSlow = useAnimatedStyle(() => ({ transform: [{ translateY: Math.min(scrollY.get() * 0.025, 90) }] }));
  const drift = useAnimatedStyle(() => ({ transform: [{ translateX: -((scrollY.get() * 0.06) % (width + 200)) + 100 }] }));
  const H = Math.round(height * 0.42);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Animated.View style={[{ position: 'absolute', top: height * 0.12, left: 0, right: 0 }, drift]}>
        <Svg width={width + 200} height={120}>
          {[[40, 30, 1], [230, 70, 0.8], [380, 24, 1.2]].map(([x, y, sc], i) => (
            <G key={i} opacity={0.75}>
              <Circle cx={x} cy={y + 10} r={14 * sc} fill="#FFFFFF" />
              <Circle cx={x + 16 * sc} cy={y} r={18 * sc} fill="#FFFFFF" />
              <Circle cx={x + 36 * sc} cy={y + 10} r={13 * sc} fill="#FFFFFF" />
              <Rect x={x - 6 * sc} y={y + 10} width={48 * sc} height={14 * sc} rx={7 * sc} fill="#FFFFFF" />
            </G>
          ))}
        </Svg>
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0 }, sinkSlow]}>
        <MountainLayer seed={11} width={width} height={H} fill={`${color.main}22`} count={6} minH={H * 0.45} maxH={H * 0.85} snow />
      </Animated.View>
      <Animated.View style={[{ position: 'absolute', left: 0, right: 0, bottom: 0 }, sink]}>
        <MountainLayer seed={23} width={width} height={Math.round(H * 0.7)} fill={`${color.main}33`} count={5} minH={H * 0.2} maxH={H * 0.5} />
      </Animated.View>
    </View>
  );
}

/** Vijugava staza kroz čvorove (završeni dio u boji nivoa) + ukrasi zone sa strane. */
export function Trail({ xs, row, cy, width, doneUpTo, color, land, unlocked }: {
  xs: number[]; row: number; cy: number; width: number; doneUpTo: number; color: LevelColor; land: Land; unlocked: boolean;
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
  // jasna staza: traka pijeska (u snijegu svijetla), preko nje tačkice — pređeni dio u boji etape
  const way = land === 'hoch' || land === 'gipfel' ? '#F7F4EE' : land === 'fels' ? '#ECE5D6' : P.path;
  return (
    <Svg width={width} height={pts.length * row} style={StyleSheet.absoluteFill} pointerEvents="none">
      {pts.map(([x, y], i) => {
        // ukras uz svaki čvor, na strani suprotnoj od čvora (srednji čvorovi naizmjenično)
        const left = x > width / 2 + 10 || (Math.abs(x - width / 2) <= 10 && i % 4 === 0);
        return <Deco key={`d${i}`} land={land} x={left ? 22 : width - 22} y={y + 30} i={i} />;
      })}
      <Path d={seg(0, last)} stroke={unlocked ? way : '#E7ECF0'} strokeWidth={22} strokeLinecap="round" fill="none" opacity={0.95} />
      <Path d={seg(0, last)} stroke={C.lockedDark} strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" fill="none" />
      {done > 0 && <Path d={seg(0, done)} stroke={color.main} strokeWidth={6} strokeDasharray="1 13" strokeLinecap="round" fill="none" />}
    </Svg>
  );
}

/** Ukras uz stazu prema predjelu (na rubu, daleko od čvorova). */
function Deco({ land, x, y, i }: { land: Land; x: number; y: number; i: number }) {
  const alt = i % 4 === 1;
  switch (land) {
    case 'tal':
      return alt ? <Pine x={x} y={y} s={0.75} c={P.pineLight} /> : <Bush x={x} y={y} s={0.75} c={P.leaf} />;
    case 'wiese':
    case 'alm':
      return (
        <G>
          <Path d={`M${x - 8},${y} Q${x - 9},${y - 10} ${x - 13},${y - 15} M${x},${y} Q${x},${y - 12} ${x + 1},${y - 18} M${x + 8},${y} Q${x + 9},${y - 10} ${x + 13},${y - 14}`} stroke={P.leafDark} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={0.7} />
          <Circle cx={x - 13} cy={y - 16} r={3} fill={P.flowerW} />
          <Circle cx={x + 1} cy={y - 19} r={3} fill={alt ? P.flowerP : P.flowerY} />
          <Circle cx={x + 13} cy={y - 15} r={3} fill={P.flowerW} />
        </G>
      );
    case 'wald':
      return (
        <G>
          <Pine x={x - 6} y={y} s={0.85} c={P.pine} />
          <Pine x={x + 8} y={y + 4} s={0.6} c={P.pineDark} />
        </G>
      );
    case 'lichtung':
      return alt ? <Tree x={x} y={y} s={0.6} /> : (
        <G>
          <Circle cx={x - 8} cy={y - 4} r={3} fill={P.flowerY} />
          <Circle cx={x + 4} cy={y - 8} r={3} fill={P.flowerW} />
          <Circle cx={x + 10} cy={y - 2} r={3} fill={P.flowerY} />
        </G>
      );
    case 'hang':
      return alt ? <Pine x={x} y={y} s={0.75} c={P.pine} /> : <Rock x={x} y={y} s={0.7} />;
    case 'fels':
      return <Rock x={x} y={y} s={alt ? 0.9 : 0.65} />;
    default: // hoch, gipfel: kamen sa snijegom
      return (
        <G>
          <Rock x={x} y={y} s={alt ? 0.85 : 0.65} />
          <Path d={`M${x - 6},${y - (alt ? 13 : 10)} L${x - 2},${y - (alt ? 15 : 11)} L${x + 8},${y - (alt ? 10 : 8)} L${x + 2},${y - (alt ? 8 : 6)} Z`} fill="#FFFFFF" />
        </G>
      );
  }
}

const s = StyleSheet.create({
  scene: { borderRadius: 22, overflow: 'hidden', borderWidth: 2, borderColor: 'rgba(255,255,255,0.8)' },
});
