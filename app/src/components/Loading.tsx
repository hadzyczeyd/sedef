import { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet, View } from 'react-native';

import { tr } from '@/lib/i18n';

import { BRAND } from './Logo';

/** Ista slika kao sistemski splash (app.json → expo-splash-screen, imageWidth 340): logo s podnaslovom. */
const SPLASH = require('../../assets/images/splash-icon.png');
export const SPLASH_W = 340;

/**
 * Ekran za učitavanje (poslije sistemskog splash ekrana): ista slika na istom mjestu, pa splash i ovaj ekran
 * izgledaju kao jedan — samo se ispod pojave tri tačke koje se „penju“. Kad je `hide`, ekran se izblijedi i javi `onDone`.
 * (Ugrađeni Animated, ne Reanimated: izlazne animacije Reanimateda na webu zapnu.)
 */
export function Loading({ hide, onDone }: { hide: boolean; onDone: () => void }) {
  const [fade] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (!hide) return;
    Animated.timing(fade, { toValue: 0, duration: 320, useNativeDriver: true }).start(() => onDone());
  }, [hide, fade, onDone]);
  return (
    <Animated.View style={[StyleSheet.absoluteFill, s.wrap, { opacity: fade }]} pointerEvents={hide ? 'none' : 'auto'}>
      <Image source={SPLASH} style={{ width: SPLASH_W, height: SPLASH_W }} resizeMode="contain"
        accessibilityLabel={`Riječ po riječ kroz Kuran – ${tr('Discover the most frequent words of the Qur’an in the context of the verses').replace('\n', ' ')}`} />
      {/* tačke ispod slike, a slika ostaje tačno u sredini kao na splash ekranu */}
      <View style={[s.dots, { top: '50%', marginTop: SPLASH_W * 0.5 }]}>{[0, 1, 2].map((i) => <Dot key={i} i={i} />)}</View>
    </Animated.View>
  );
}

function Dot({ i }: { i: number }) {
  const [v] = useState(() => new Animated.Value(0));
  useEffect(() => {
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(i * 160),
      Animated.timing(v, { toValue: 1, duration: 360, useNativeDriver: true }),
      Animated.timing(v, { toValue: 0, duration: 360, useNativeDriver: true }),
      Animated.delay((2 - i) * 160),
    ]));
    loop.start();
    return () => loop.stop();
  }, [i, v]);
  return (
    <Animated.View style={[s.dot, {
      opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] }),
      transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }],
    }]} />
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', zIndex: 100, backgroundColor: '#FFFFFF' },
  dots: { position: 'absolute', flexDirection: 'row', gap: 8, height: 24, alignItems: 'flex-end' },
  // tri bisera
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: BRAND.pearl, borderWidth: 1.5, borderColor: '#134E3A' }, // ekran učenja je uvijek bijel (kao sistemski splash)
});
