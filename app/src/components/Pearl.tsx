import { memo } from 'react';
import { Image } from 'react-native';

/** Biser s loga (izrezan u content/bs/logo-merdzan.mjs). Isti svuda u aplikaciji. */
export const PEARL = require('../../assets/images/pearl.png');

/** `pale` = nedovoljno bisera (blijed). */
export const Pearl = memo(function Pearl({ size = 24, pale }: { size?: number; pale?: boolean }) {
  return <Image source={PEARL} style={{ width: size, height: size, opacity: pale ? 0.45 : 1 }} resizeMode="contain" accessible={false} accessibilityIgnoresInvertColors />;
});
