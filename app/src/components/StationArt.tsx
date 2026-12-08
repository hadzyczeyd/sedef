import { memo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/**
 * Pozadina kartice odmorišta: mekana (namjerno „zamućena“, bez sitnih detalja) ilustracija vrste mjesta
 * iz naziva stanice (ruta.csv) — vodopad, most, džamija, tvrđava, jezero, pećina, planina, rijeka ili čaršija.
 * Preko nje ide tamni preliv od 60 % da tekst bude jasan.
 */
export type StationKind = 'waterfall' | 'bridge' | 'mosque' | 'town' | 'fortress' | 'lake' | 'cave' | 'mountain' | 'river';

const RULES: [StationKind, RegExp][] = [
  ['waterfall', /vodopad|buk|skakavac|kravica|koćuša|mlinčić/i],
  ['bridge', /most|ćuprij/i],
  ['mosque', /džamij|sebilj|medres|turbe/i],
  ['town', /sahat|bezistan|\bhan\b|konak|kujundžiluk/i],
  ['fortress', /kula|tvrđav|stari grad|gradina|tabija|pećigrad|podzvizd/i],
  ['lake', /jezer|hazna|blato|otoc|otok/i],
  ['cave', /pećin|vjetrenic/i],
  ['mountain', /planin|vlašić|maglić|perućic|prašum|bijambare|konjuh|piramid|blidinje|zelengor|lukomir|cincar|čvrsnic|prenj|trebević|igman|bjelašnic|majevic/i],
  ['river', /kanjon|rijek|vrelo|izvor|kanal|sastavci|duman|safikadin/i],
];
export const stationKind = (place: string): StationKind => RULES.find(([, re]) => re.test(place))?.[0] ?? 'town';

const W = 360; const H = 160;
const HILL = '#3E6B4F'; const HILL2 = '#2B5039'; const STONE = '#D9CDB4'; const WATER = '#5FB3B0';

function Scene({ kind }: { kind: StationKind }): ReactNode {
  switch (kind) {
    case 'waterfall':
      return (
        <G>
          <Path d="M0,60 Q60,30 120,48 L120,160 L0,160 Z" fill={HILL2} />
          <Path d="M240,48 Q300,26 360,56 L360,160 L240,160 Z" fill={HILL2} />
          <Rect x={150} y={44} width={60} height={96} rx={14} fill={WATER} opacity={0.85} />
          <Rect x={162} y={44} width={10} height={96} rx={5} fill="#E6F6F4" opacity={0.7} />
          <Rect x={188} y={44} width={8} height={96} rx={4} fill="#E6F6F4" opacity={0.6} />
          <Ellipse cx={180} cy={142} rx={90} ry={16} fill="#E6F6F4" opacity={0.55} />
          <Path d="M0,150 Q180,128 360,150 L360,160 L0,160 Z" fill={WATER} />
        </G>
      );
    case 'bridge':
      return (
        <G>
          <Path d="M0,70 Q90,40 180,62 Q270,40 360,72 L360,160 L0,160 Z" fill={HILL} />
          <Path d="M0,128 Q180,116 360,128 L360,160 L0,160 Z" fill={WATER} />
          <Path d="M70,124 Q180,30 290,124 L272,124 Q180,56 88,124 Z" fill={STONE} />
          <Rect x={60} y={118} width={34} height={10} fill={STONE} />
          <Rect x={266} y={118} width={34} height={10} fill={STONE} />
        </G>
      );
    case 'mosque':
      return (
        <G>
          <Path d="M0,96 Q120,70 240,90 Q300,80 360,96 L360,160 L0,160 Z" fill={HILL} />
          <Rect x={120} y={86} width={110} height={58} fill={STONE} />
          <Path d="M130,88 Q175,30 220,88 Z" fill={STONE} />
          <Rect x={246} y={36} width={14} height={108} fill={STONE} />
          <Path d="M244,40 L253,12 L262,40 Z" fill={STONE} />
          <Rect x={242} y={62} width={22} height={6} fill={STONE} />
          <Path d="M150,144 L150,112 Q160,100 170,112 L170,144 Z M185,144 L185,112 Q195,100 205,112 L205,144 Z" fill="#9C8C6E" />
          <Path d="M0,144 L360,144 L360,160 L0,160 Z" fill={HILL2} />
        </G>
      );
    case 'town':
      return (
        <G>
          <Path d="M0,90 Q180,60 360,92 L360,160 L0,160 Z" fill={HILL} />
          {[[40, 104], [86, 98], [210, 100], [262, 106], [306, 100]].map(([x, y], i) => (
            <G key={i}>
              <Rect x={x} y={y} width={38} height={160 - y} fill={STONE} />
              <Path d={`M${x - 6},${y} L${x + 19},${y - 22} L${x + 44},${y} Z`} fill="#7A4A32" />
            </G>
          ))}
          <Rect x={150} y={44} width={30} height={116} fill={STONE} />
          <Path d="M146,46 L165,18 L184,46 Z" fill="#7A4A32" />
          <Circle cx={165} cy={66} r={9} fill="#9C8C6E" />
        </G>
      );
    case 'fortress':
      return (
        <G>
          <Path d="M0,120 Q90,60 180,52 Q270,60 360,120 L360,160 L0,160 Z" fill={HILL} />
          <Rect x={110} y={52} width={140} height={50} fill={STONE} />
          {Array.from({ length: 8 }, (_, i) => <Rect key={i} x={110 + i * 18} y={44} width={10} height={10} fill={STONE} />)}
          <Rect x={160} y={20} width={40} height={82} fill={STONE} />
          {Array.from({ length: 3 }, (_, i) => <Rect key={i} x={160 + i * 15} y={12} width={10} height={10} fill={STONE} />)}
          <Path d="M172,102 L172,80 Q180,70 188,80 L188,102 Z" fill="#9C8C6E" />
        </G>
      );
    case 'lake':
      return (
        <G>
          <Path d="M0,80 Q70,40 150,70 Q230,34 360,78 L360,160 L0,160 Z" fill={HILL2} />
          <Ellipse cx={180} cy={128} rx={210} ry={34} fill={WATER} />
          <Ellipse cx={150} cy={122} rx={60} ry={5} fill="#E6F6F4" opacity={0.5} />
          <Ellipse cx={240} cy={136} rx={40} ry={4} fill="#E6F6F4" opacity={0.4} />
        </G>
      );
    case 'cave':
      return (
        <G>
          <Path d="M0,40 Q180,0 360,40 L360,160 L0,160 Z" fill="#6B5B48" />
          <Path d="M110,160 L110,100 Q180,30 250,100 L250,160 Z" fill="#1E1812" />
          <Path d="M130,160 Q180,120 230,160 Z" fill="#3A2E22" />
        </G>
      );
    case 'mountain':
      return (
        <G>
          <Path d="M0,130 L80,50 L130,90 L200,26 L270,84 L320,56 L360,90 L360,160 L0,160 Z" fill={HILL2} />
          <Path d="M186,40 L200,26 L214,40 L204,38 L200,44 Z" fill="#F3EBD8" />
          <Path d="M0,140 Q180,110 360,140 L360,160 L0,160 Z" fill={HILL} />
        </G>
      );
    default: // river
      return (
        <G>
          <Path d="M0,50 Q60,40 110,160 L0,160 Z" fill={HILL2} />
          <Path d="M360,50 Q300,40 250,160 L360,160 Z" fill={HILL2} />
          <Path d="M150,40 Q170,90 130,160 L230,160 Q190,90 210,40 Z" fill={WATER} />
          <Path d="M175,50 Q182,100 165,150" stroke="#E6F6F4" strokeWidth={4} opacity={0.5} fill="none" />
        </G>
      );
  }
}

export const StationArt = memo(function StationArt({ place }: { place: string }) {
  const kind = stationKind(place);
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice">
        <Defs>
          <LinearGradient id="stSky" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#E9C98A" />
            <Stop offset="1" stopColor="#9DC3B5" />
          </LinearGradient>
        </Defs>
        <Rect x={0} y={0} width={W} height={H} fill="url(#stSky)" />
        <Circle cx={300} cy={34} r={18} fill="#FFF1C9" opacity={0.8} />
        {/* mekano: cijela scena malo providna, bez oštrih detalja */}
        <G opacity={0.9}><Scene kind={kind} /></G>
      </Svg>
      {/* tamni preliv 60 % */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(14,36,28,0.6)' }]} />
    </View>
  );
});
