import { Image, StyleSheet, Text, useWindowDimensions } from 'react-native';

import { MAX_FONT_MULT, fitLine, shown } from '@/lib/fit';
import { F, NIGHT } from '@/theme';

/**
 * Logo „Riječ po riječ kroz Kuran“ — korisnikova slika (karta BiH s biserima), bez izmjena crteža;
 * `content/bs/icon-bs.mjs` ukloni bijelu pozadinu: `logo-lockup.png` = s tekstom „KURAN riječ po riječ“.
 * Boje iz logotipa se koriste za natpise.
 */
// logo je od 8.12.2026. tamni smaragd (content/bs/logo-green.mjs); ključ `navy` ostaje radi postojećeg koda.
// Noću se natpis u boji loga ne bi vidio na tamnoj podlozi, pa je bijel.
export const BRAND = { navy: NIGHT ? '#FFFFFF' : '#134E3A', gold: '#E8B526', pearl: '#F4F2EE' };

const LOCKUP = require('../../assets/images/logo-lockup.png');

/**
 * Naslov „Kur’an riječ po riječ“ na smaragdnoj traci. Uvijek cijeli, u jednom redu: slova su najviše `size`,
 * a na uskom ekranu ili uz povećan sistemski font se smanje koliko treba da stane u `width`.
 */
export function BrandName({ width, size = 26 }: { width: number; size?: number }) {
  const mult = shown(1, useWindowDimensions().fontScale);
  const fontSize = fitLine('Kur’an riječ po riječ', width, size * mult, true) / mult;
  return (
    <Text style={[s.name, { fontSize }]} accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} maxFontSizeMultiplier={MAX_FONT_MULT}>
      Kur’an <Text style={{ color: '#D4AF37' }}>riječ po riječ</Text>
    </Text>
  );
}

/** Cijeli logo (karta + „KURAN riječ po riječ“); `size` = širina. */
export function BrandLockup({ size = 200 }: { size?: number }) {
  return (
    <Image source={LOCKUP} style={{ width: size, height: size }} resizeMode="contain"
      accessibilityRole="image" accessibilityLabel="Riječ po riječ kroz Kuran" accessibilityIgnoresInvertColors />
  );
}

const s = StyleSheet.create({
  name: { fontFamily: F.bold, color: '#FAF6EE' },
});
