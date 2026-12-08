import { useEffect, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

import { Pearl } from './Pearl';

/**
 * Veliko finale (iznenađenje, nigdje se ne najavljuje): preostali biseri padaju kao kiša
 * (najviše 60 kapi na ekranu, da telefon ne uspori). Samo ukras: ne prima dodire.
 */
export function PearlRain({ count, startDelay = 0, times = 3 }: {
  count: number;
  /** ms prije prve kapi (finale: prvo „Elhamdulillah“, pa kiša) */
  startDelay?: number;
  /** koliko puta svaka kap padne; -1 = dok je ekran otvoren */
  times?: number;
}) {
  const { width, height } = useWindowDimensions();
  const [drops] = useState(() => Array.from({ length: Math.max(0, Math.min(60, count)) }, () => ({
    x: Math.random(), delay: startDelay + Math.random() * 2500, duration: 2200 + Math.random() * 1800, size: 14 + Math.random() * 14, times,
  })));
  if (!drops.length) return null;
  return (
    // zIndex + elevation: na Androidu kartice i dugmad s elevation inače prekriju kišu
    <View style={[StyleSheet.absoluteFill, { zIndex: 50, elevation: 50 }]} pointerEvents="none">
      {drops.map((d, i) => <Drop key={i} {...d} width={width} height={height} />)}
    </View>
  );
}

function Drop({ x, delay, duration, size, width, height, times }: { x: number; delay: number; duration: number; size: number; width: number; height: number; times: number }) {
  const y = useSharedValue(0);
  useEffect(() => {
    // pada `times` puta (-1 = bez kraja), pa ostane mirno
    y.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.in(Easing.quad) }), times, false));
    return () => cancelAnimation(y);
  }, [y, delay, duration, times]);
  const style = useAnimatedStyle(() => ({
    opacity: y.value > 0 && y.value < 1 ? 1 : 0,
    transform: [{ translateY: -size * 2 + y.value * (height + size * 3) }],
  }));
  return (
    <Animated.View style={[s.drop, { left: x * (width - size) }, style]}><Pearl size={size} /></Animated.View>
  );
}

const s = StyleSheet.create({ drop: { position: 'absolute', top: 0 } });
