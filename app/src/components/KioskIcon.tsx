import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';

import type { KioskItem } from '@/lib/rewards';

/** Bakreni sahan s poklopcem, za sva slana jela. */
function Sahan({ size }: { size: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      {/* posuda: širok obod i plitko dno */}
      <Path d="M8 41 C10 53 20 57 32 57 C44 57 54 53 56 41 Z" fill="#A85A2A" />
      <Path d="M14 46 C18 52 25 54 32 54 C39 54 46 52 50 46" stroke="#E9A66B" strokeWidth={1.8} fill="none" strokeLinecap="round" />
      <Ellipse cx={32} cy={41} rx={29} ry={6} fill="#8A4720" />
      <Ellipse cx={32} cy={39.6} rx={29} ry={5.6} fill="#D98B4E" />
      {/* poklopac s dugmetom */}
      <Path d="M11 38 C11 23 21 15 32 15 C43 15 53 23 53 38 C47 41.5 17 41.5 11 38 Z" fill="#C8743A" />
      <Path d="M17 34 C18 25 23 20 29 18.5" stroke="#F6C79A" strokeWidth={2.6} fill="none" strokeLinecap="round" />
      {/* ukucana šara */}
      <Path d="M13 33 L17.5 29.5 L22 33.5 L27 30 L32 34 L37 30 L42 33.5 L46.5 29.5 L51 33" stroke="#7E3F1B" strokeWidth={1.5} fill="none" strokeLinejoin="round" />
      <Ellipse cx={32} cy={15.5} rx={5} ry={1.8} fill="#8A4720" />
      <Circle cx={32} cy={11.5} r={3.8} fill="#D98B4E" />
      <Circle cx={30.8} cy={10.4} r={1.1} fill="#F6C79A" />
    </Svg>
  );
}

/** Znak okrijepe iz Halal kioska: slano = sahan, piće i slatko = emoji. */
export function KioskIcon({ item, size }: { item: KioskItem; size: number }) {
  return (
    <View style={[s.box, { width: size * 1.45 }]} accessible={false}>
      {item.kind === 'salty' ? <Sahan size={size * 1.2} /> : <Text style={{ fontSize: size }} maxFontSizeMultiplier={1}>{item.emoji}</Text>}
    </View>
  );
}

const s = StyleSheet.create({ box: { alignItems: 'center', justifyContent: 'center' } });
