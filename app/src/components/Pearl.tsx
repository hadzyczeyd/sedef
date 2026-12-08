import { memo } from 'react';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

/**
 * Biser (valuta i čvor riječi na stazi), kao u logu: bijeli sedefasti biser.
 * `pale` = još nedostignut (blijed), `glow` = zlatni rub (dostignut čvor).
 */
export const Pearl = memo(function Pearl({ size = 16, pale, ring }: { size?: number; pale?: boolean; ring?: string }) {
  const id = pale ? 'pp' : 'pw';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <RadialGradient id={id} cx="38%" cy="32%" r="70%">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="0.55" stopColor={pale ? '#E6EBF0' : '#F4F2EE'} />
          <Stop offset="1" stopColor={pale ? '#C9D3DC' : '#D9D2C6'} />
        </RadialGradient>
      </Defs>
      <Circle cx="12" cy="12" r={ring ? 10.2 : 11} fill={`url(#${id})`} stroke={ring ?? (pale ? '#C3D0DC' : '#B9AE9C')} strokeWidth={ring ? 2.6 : 1} />
      <Circle cx="8.6" cy="8" r="2.6" fill="#FFFFFF" opacity={pale ? 0.5 : 0.95} />
      {/* nježni sedefasti odsjaj */}
      <Circle cx="15" cy="16" r="3.2" fill={pale ? '#DDE4EA' : '#EFE3F2'} opacity={0.6} />
    </Svg>
  );
});
