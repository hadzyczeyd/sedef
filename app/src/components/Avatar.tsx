import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';

import type { IconName } from './ui';

/** Avatari profila: ikona + boja (bez slika ljudi). */
export const AVATARS: IconName[] = [
  'triangle', 'snow', 'leaf', 'flame', 'moon', 'sunny', 'star', 'compass', 'rocket', 'planet', 'paw', 'diamond',
];
export const AVATAR_COLORS = ['#1F6FB2', '#13857A', '#2E9D5B', '#C98A1B', '#D9631E', '#C0442F', '#7B4FC9', '#3A4F9E'];

export function Avatar({ icon, color, size = 48, ring }: { icon: string; color: string; size?: number; ring?: string }) {
  return (
    <View style={{
      width: size, height: size, borderRadius: size / 2, backgroundColor: color, alignItems: 'center', justifyContent: 'center',
      borderWidth: ring ? Math.max(2, size / 16) : 0, borderColor: ring,
    }}>
      <Ionicons name={icon as IconName} size={size * 0.5} color="#fff" />
    </View>
  );
}
