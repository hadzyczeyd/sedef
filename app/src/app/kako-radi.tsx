import { StyleSheet, Text, View } from 'react-native';

import { BootIcon } from '@/components/EtapaIcon';
import { Pearl } from '@/components/Pearl';
import { Screen } from '@/components/Screen';
import { Btn, Card, Label } from '@/components/ui';
import { LESSONS, quranCoverage } from '@/content';
import { tr } from '@/lib/i18n';
import { go, goBack } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { C, F, fmtNum } from '@/theme';

/**
 * „Kako ovo radi“ (dugme „i“): cilj učenja, kako se uči i sistem nagrada — kratko, u tri dijela.
 * Brojevi (riječi, % teksta) se računaju iz sadržaja, pa ostaju tačni kad se dodaju riječi.
 */
type Row = [string, string, string];
const LEARN: Row[] = [
  ['🔊', 'New word', 'Listen to it, then tap it in each verse – there you see what it means in that verse.'],
  ['✏️', 'Practice', 'Short exercises after each word: choose the meaning, find the word in a new verse, complete the verse, find the pairs.'],
  ['🔁', 'Reviewing','Learned words come back for review – first more often, then less and less. On the start page: “Review words”.'],
  ['📖', 'My words', 'All your learned words with their meaning in one list (Profile → My words).'],
  ['📌', 'Learn by heart', 'Save verse parts with 📌 and learn them by heart at the rest stops.'],
];
const REWARDS: Row[] = [
  ['boot', 'Learn words', 'Each word is one step on your path. The path leads through 20 stages from the valley to the summit.'],
  ['📍', 'Stage', 'The small sign at the top shows which stage you are on (1–20).'],
  ['✨', 'Flags', 'After each lesson you get 1–3 flags: 3 = no mistakes. You can repeat a lesson to get all 3.'],
  ['pearl', 'Crystals', 'Every flag gives you 1 crystal. Reviewing words gives +2.'],
  ['🫖', 'Rest stop & hut','After every 10 words you reach a rest stop: find the pairs, then get a refreshment at the hut kiosk.'],
  ['boot', 'Equipment', 'Buy new hiking boots with crystals – you wear them from the next stage.'],
  ['🏅', 'Hiking badge', 'At the end of each stage you receive its badge.'],
];

export default function Rules() {
  const all = quranCoverage(LESSONS.map((l) => l.id));
  return (
    <Screen footer={<Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />}>
      <Text style={s.h1}>{tr('How it works')}</Text>
      {/* cilj: zašto ove riječi */}
      <Card style={{ gap: 6, padding: 14 }}>
        <Label>{tr('Goal')}</Label>
        <Text style={s.goal}>{tr('You learn {n} important words of the Qur’an – each one in real verses. Together they make up about {p}% of the Qur’an text.', { n: fmtNum(LESSONS.length), p: all })}</Text>
      </Card>
      <Btn kind="secondary" icon="play-circle" title={tr('Show the guide again')} onPress={() => go('/vodic')} />
      <Section title={tr('How you learn')} rows={LEARN} />
      <Section title={tr('Rewards')} rows={REWARDS} />
    </Screen>
  );
}

function Section({ title, rows }: { title: string; rows: Row[] }) {
  const p = useProgress();
  return (
    <Card style={{ gap: 12, padding: 14 }}>
      <Label>{title}</Label>
      {rows.map(([icon, name, text]) => (
        <View key={name} style={s.row}>
          {/* „boot“ = obuća iz aplikacije (ona koju učenik nosi), ne emoji */}
          {icon === 'boot'
            ? <View style={s.iconBox}><BootIcon size={32} color={p.boots} /></View>
            : icon === 'pearl' ? <View style={s.iconBox}><Pearl size={30} /></View>
              : <Text style={s.icon}>{icon}</Text>}
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{tr(name)}</Text>
            <Text style={s.text}>{tr(text)}</Text>
          </View>
        </View>
      ))}
    </Card>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  goal: { fontFamily: F.medium, fontSize: 15, color: C.ink, lineHeight: 22 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  icon: { fontSize: 26, width: 34, textAlign: 'center' },
  iconBox: { width: 34, alignItems: 'center', paddingTop: 2 },
  title: { fontFamily: F.bold, fontSize: 16, color: C.ink },
  text: { fontFamily: F.text, fontSize: 14, color: C.inkSoft, lineHeight: 20 },
});
