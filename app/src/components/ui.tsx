import { Ionicons } from '@expo/vector-icons';
import { useEffect, type ComponentProps, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { breakable } from '@/lib/fit';
import { C, F, type EtapaSymbol } from '@/theme';

import { SymbolIcon } from './EtapaIcon';

type Kind = 'primary' | 'secondary' | 'quiet' | 'gold' | 'danger';
export type IconName = ComponentProps<typeof Ionicons>['name'];

const KIND: Record<Kind, { bg: string; edge: string; fg: string; border?: string }> = {
  primary: { bg: C.pri, edge: C.priDark, fg: '#fff' },
  gold: { bg: C.gold, edge: C.goldDark, fg: '#fff' },
  danger: { bg: C.red, edge: C.redDark, fg: '#fff' },
  secondary: { bg: C.card, edge: C.lineDark, fg: C.pri, border: C.line },
  quiet: { bg: 'transparent', edge: 'transparent', fg: C.pri },
};

/** "3D" dugme u stilu igre: donja ivica tamnija, pri pritisku se spusti. */
export function Btn({ title, onPress, kind = 'primary', disabled, style, big, small, icon, symbol, color }: {
  title: string; onPress: () => void; kind?: Kind; disabled?: boolean; style?: StyleProp<ViewStyle>; big?: boolean; icon?: IconName;
  /** manji tekst u jednom redu (dugmad jedno pored drugog) — smanji se sam ako ne stane */
  small?: boolean;
  /** znak etape/odmorišta umjesto Ionicons ikone */
  symbol?: EtapaSymbol;
  color?: { main: string; dark: string; fg?: string };
}) {
  const k = { ...KIND[kind], ...(color?.fg ? { fg: color.fg } : null) };
  const bg = color?.main ?? k.bg;
  const edge = color?.dark ?? k.edge;
  const raised = kind !== 'quiet';
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={[{ opacity: disabled ? 0.45 : 1 }, style]}>
      {({ pressed }) => (
        <View style={[s.btnEdge, raised && { backgroundColor: edge, paddingBottom: pressed ? 1 : 4 }, big && { borderRadius: 20 }]}>
          <View style={[s.btn, { backgroundColor: bg, marginTop: raised && pressed ? 3 : 0 }, k.border && { borderWidth: 2, borderColor: k.border },
            small && { paddingHorizontal: 12, gap: 8 }, big && { minHeight: 66, borderRadius: 20 }]}>
            {symbol ? <SymbolIcon symbol={symbol} size={big ? 28 : 24} color={k.fg} bg={bg} />
              : icon && <Ionicons name={icon} size={big ? 24 : small ? 18 : 20} color={k.fg} />}
            {/* veliki sistemski font: tekst se smanji (najviše 1,2×) umjesto da se lomi usred riječi */}
            <Text style={[s.btnText, { color: k.fg, flexShrink: 1 }, big && { fontSize: 21 }, small && { fontSize: 15 }]}
              {...(small ? { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.7, maxFontSizeMultiplier: 1.15 }
                : { numberOfLines: 2, adjustsFontSizeToFit: true, minimumFontScale: 0.75, maxFontSizeMultiplier: 1.2 })}>{breakable(title)}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Label({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[s.label, style]}>{children}</Text>;
}

export function Body({ children, style }: { children: ReactNode; style?: object }) {
  return <Text style={[s.body, style]}>{children}</Text>;
}

/** Animirana traka napretka. */
export function ProgressBar({ value, color = C.pri, height = 14, track = C.line }: { value: number; color?: string; height?: number; track?: string }) {
  // Animira se pomak (translateX, na GPU), ne širina — širina bi tražila novi raspored ekrana u svakom frejmu.
  const v = useSharedValue(0);
  const w = useSharedValue(0);
  useEffect(() => { v.set(withTiming(Math.max(0, Math.min(1, value)), { duration: 450 })); }, [value, v]);
  const fill = useAnimatedStyle(() => ({ transform: [{ translateX: -(1 - v.get()) * w.get() }] }));
  return (
    <View style={[s.track, { height, borderRadius: height / 2, backgroundColor: track }]} onLayout={(e) => w.set(e.nativeEvent.layout.width)}
      accessibilityRole="progressbar" accessibilityValue={{ now: Math.round(value * 100), min: 0, max: 100 }}>
      <Animated.View style={[{ height, borderRadius: height / 2, backgroundColor: color, width: '100%' }, fill]}>
        <View style={[s.shine, { borderRadius: height / 2 }]} />
      </Animated.View>
    </View>
  );
}

/** Mala oznaka sa ikonom (npr. biseri na početnoj). */
export function Chip({ icon, glyph, text, color, bg, label }: { icon?: IconName; /** umjesto ikone, npr. <Pearl /> */ glyph?: ReactNode; text: string | number; color: string; bg: string; label?: string }) {
  return (
    <View style={[s.chip, { backgroundColor: bg }]} accessibilityLabel={label}>
      {glyph ?? (icon ? <Ionicons name={icon} size={18} color={color} /> : null)}
      <Text style={[s.chipText, { color }]} numberOfLines={1} maxFontSizeMultiplier={1.2}>{text}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  btnEdge: { borderRadius: 16, borderCurve: 'continuous' },
  btn: { minHeight: 54, borderRadius: 16, paddingHorizontal: 20, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10 },
  btnText: { fontFamily: F.bold, fontSize: 17, letterSpacing: 0.3, textAlign: 'center' },
  card: { backgroundColor: C.card, borderRadius: 20, borderCurve: 'continuous', padding: 18, borderWidth: 2, borderColor: C.line },
  label: { fontFamily: F.medium, fontSize: 13, color: C.inkSoft, letterSpacing: 0.8, textTransform: 'uppercase' },
  body: { fontFamily: F.text, fontSize: 18, color: C.ink, lineHeight: 23 },
  track: { width: '100%', overflow: 'hidden' },
  shine: { position: 'absolute', top: 3, left: 8, right: 8, height: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 6 },
  chipText: { fontFamily: F.bold, fontSize: 15 },
});
