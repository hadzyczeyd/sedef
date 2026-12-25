import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { MAX_FONT_MULT, fitLine, shown } from '@/lib/fit';
import { F, NIGHT } from '@/theme';

/**
 * Logo „MERDŽAN“ — korisnikova slika (karta BiH s biserima), bez izmjena crteža;
 * `content/bs/logo-merdzan.mjs`: `logo-mark.png` = samo karta, `logo-lockup.png` = karta s nazivom.
 * Boje iz logotipa se koriste za natpise.
 */
// logo je od 8.12.2026. tamni smaragd (content/bs/logo-green.mjs); ključ `navy` ostaje radi postojećeg koda.
// Noću se natpis u boji loga ne bi vidio na tamnoj podlozi, pa je bijel.
export const BRAND = { navy: NIGHT ? '#FFFFFF' : '#134E3A', gold: '#E8B526', pearl: '#F4F2EE' };

/** naziv aplikacije */
export const APP_NAME = 'MERDŽAN';

const MARK = require('../../assets/images/logo-mark.png');
const LOCKUP = require('../../assets/images/logo-lockup.png');

const MARK_W = 42;
const GAP = 8;

/**
 * Logo i naziv na smaragdnoj traci. Naziv je uvijek cijeli, u jednom redu: slova su najviše `size`,
 * a na uskom ekranu ili uz povećan sistemski font se smanje koliko treba da sve stane u `width`.
 */
export function BrandName({ width, size = 28 }: { width: number; size?: number }) {
  const mult = shown(1, useWindowDimensions().fontScale);
  const fontSize = fitLine(APP_NAME, width - MARK_W - GAP, size * mult, true) / mult;
  return (
    <View style={s.brand}>
      <Image source={MARK} style={{ width: MARK_W, height: MARK_W }} resizeMode="contain" accessible={false} accessibilityIgnoresInvertColors />
      <Text style={[s.name, { fontSize }]} accessibilityRole="header" numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_MULT}>{APP_NAME}</Text>
    </View>
  );
}

/** Cijeli logo (karta s nazivom); `size` = širina. */
export function BrandLockup({ size = 200 }: { size?: number }) {
  return (
    <Image source={LOCKUP} style={{ width: size, height: size }} resizeMode="contain"
      accessibilityRole="image" accessibilityLabel={APP_NAME} accessibilityIgnoresInvertColors />
  );
}

const s = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: GAP },
  name: { fontFamily: F.bold, color: '#FAF6EE', flexShrink: 1 },
});
