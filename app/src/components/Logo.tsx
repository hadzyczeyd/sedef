import { Image, StyleSheet, Text } from 'react-native';

import { F } from '@/theme';

/**
 * Logo QuranALP — ORIGINALNA slika korisnika (assets/images/logo-original.png), bez izmjena,
 * samo izrezana (content/icon.mjs): `logo-mark.png` = znak, `logo-lockup.png` = znak + natpis.
 * Boje iz logotipa se koriste za natpise u aplikaciji.
 */
export const BRAND = { green: '#0F4A24', gold: '#B98A26', teal: '#5E8C86', path: '#F3D99B' };

const MARK = require('../../assets/images/logo-mark.png');
const LOCKUP = require('../../assets/images/logo-lockup.png');

/** Samo znak (planine, staza, knjiga); `size` = širina. */
export function Logo({ size = 120 }: { size?: number }) {
  return <Image source={MARK} style={{ width: size, height: size * (500 / 1056) }} resizeMode="contain" accessibilityIgnoresInvertColors />;
}

/** Ime aplikacije tekstom, u bojama logotipa: „Quran“ tamnozeleno, „ALP“ zlatno. */
export function BrandName({ size = 30, style }: { size?: number; style?: object }) {
  return (
    <Text style={[s.name, { fontSize: size }, style]} accessibilityRole="header" numberOfLines={1}>
      Quran<Text style={{ color: BRAND.gold }}>ALP</Text>
    </Text>
  );
}

/** Cijeli originalni logo (znak + natpis QuranALP); `size` = širina. */
export function BrandLockup({ size = 200 }: { size?: number }) {
  return (
    <Image source={LOCKUP} style={{ width: size, height: size * (726 / 1056) }} resizeMode="contain"
      accessibilityRole="image" accessibilityLabel="QuranALP" accessibilityIgnoresInvertColors />
  );
}

const s = StyleSheet.create({
  name: { fontFamily: F.bold, color: BRAND.green, letterSpacing: 0.2 },
});
