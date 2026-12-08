import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { ReviewSession } from '@/components/ReviewSession';
import { LEVELS, levelOfItem } from '@/content';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { reviewItems } from '@/lib/quiz';
import { C } from '@/theme';

/** Ponavljanje riječi koje su na redu (najviše 8). Lista se pravi jednom, na ulazu. */
export default function Review() {
  const p = useProgress();
  // na redu su riječi za ponavljanje; ako ih nema, vježbaju se slabe riječi (Anki)
  const [weakMode] = useState(() => p.dueLemmas.length === 0 && p.weakLemmas.length > 0);
  const [items] = useState(() => reviewItems(weakMode ? p.weakLemmas : p.dueLemmas, 8));
  // pozadina: pejzaž etape u kojoj je učenik sada (kao na stazi)
  const etappe = (p.nextLesson ? levelOfItem(p.nextLesson)?.n : undefined) ?? LEVELS.length;
  return (
    <ReviewSession items={items} label={weakMode ? tr('Weak words') : tr('Review')} color={C.gold} tint={C.goldSoft} etappe={etappe} doneTitle={tr('Review complete!')}
      onFinish={(answers) => p.finishReview(answers)}
      empty={(
        <View style={s.empty}>
          <Svg width={180} height={110}>
            <Path d="M6,108 L62,34 L84,60 L120,12 L174,108 Z" fill={C.priHi} />
            <Path d="M110,26 L120,12 L130,26 L123,23 L120,29 Z" fill="#fff" />
            <Path d="M54,44 L62,34 L70,44 L64,41 L62,46 Z" fill="#fff" />
          </Svg>
          <Ionicons name="checkmark-circle" size={44} color={C.ok} style={s.emptyBadge} />
        </View>
      )} />
  );
}

const s = StyleSheet.create({
  empty: { alignSelf: 'center', alignItems: 'center' },
  emptyBadge: { position: 'absolute', right: -8, bottom: -8, backgroundColor: '#fff', borderRadius: 24 },
});
