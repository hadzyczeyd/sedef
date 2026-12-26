import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LESSONS, LEVELS, levelOfItem } from '@/content';
import { firstLocs, planKey, soundPlan, stageLocs } from '@/lib/audio';
import { MAX_FONT_MULT } from '@/lib/fit';
import { tr } from '@/lib/i18n';
import { useProgress } from '@/lib/progress';
import { QF_STORES, clearQf, planQf, qfBytes, qfMissing, resume, setQfMode, useQf } from '@/lib/qfAudio';
import { QF_ALLOWED, QF_CREDIT, type QfMode } from '@/lib/qfAudio.shared';
import { C, F, fmtNum } from '@/theme';

import { Btn, Card, Label, ProgressBar } from './ui';
import { useSoundNote } from './usePlayer';

/** sve riječi svih primjera; veličine su izmjerene na serveru (prosjek oko 50 KB po riječi) */
const ALL = new Set(LESSONS.flatMap((l) => l.examples.flatMap((e) => e.words.map((w) => w.loc)))).size;
const SIZE = { all: 760, stage: 40, allMin: 60 };

/** Drži red za preuzimanje usklađen s mjestom na putu (nova dionica, drugi profil, promjena izbora). */
export function SoundSync() {
  const { nextLesson } = useProgress();
  const { mode } = useQf();
  const key = planKey(nextLesson);
  useEffect(() => { if (mode) planQf(soundPlan(mode, nextLesson)); }, [mode, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Kratka obavijest pri dnu: tapnuta riječ se tek preuzima, ili nema interneta. */
export function SoundNotice() {
  const note = useSoundNote();
  if (!note) return null;
  return (
    <View style={s.notice} pointerEvents="none" accessibilityLiveRegion="polite">
      <Ionicons name={note === 'loading' ? 'cloud-download' : note === 'none' ? 'volume-mute' : 'cloud-offline'} size={18} color="#fff" />
      <Text style={s.noticeText} maxFontSizeMultiplier={MAX_FONT_MULT}>{note === 'loading' ? tr('Downloading the sound …') : note === 'none' ? tr('There is no recording for this word.') : tr('This sound is not on the phone yet. Connect to the internet.')}</Text>
    </View>
  );
}

function Choice({ icon, title, text, on, onPress }: { icon: 'cloud-download' | 'footsteps'; title: string; text: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ checked: on }} style={({ pressed }) => [s.choice, on && s.choiceOn, pressed && { opacity: 0.85 }]}>
      <View style={[s.choiceIcon, on && { backgroundColor: C.pri }]}><Ionicons name={icon} size={24} color={on ? '#fff' : C.pri} /></View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.choiceTitle} maxFontSizeMultiplier={MAX_FONT_MULT}>{title}</Text>
        <Text style={s.text} maxFontSizeMultiplier={MAX_FONT_MULT}>{text}</Text>
      </View>
      <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? C.pri : C.lockedDark} />
    </Pressable>
  );
}

/** Obavezan korak prije puta (i poslije brisanja snimaka): kako skinuti zvuk. */
export function SoundSetup() {
  const [mode, setMode] = useState<QfMode>('stage');
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState(false);
  const go = () => {
    setBusy(true); setBad(false);
    setQfMode(mode).catch(() => { setBusy(false); setBad(true); });
  };
  return (
    <SafeAreaView style={s.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={s.scroll}>
        <View style={s.inner}>
          <View style={s.big}><Ionicons name="volume-high" size={30} color="#fff" /></View>
          <Text style={s.h1}>{tr('Sound for every word')}</Text>
          <Text style={[s.text, { textAlign: 'center', fontSize: 16 }]}>{tr('SEDEF needs the recordings of the words. They are downloaded once – after that everything works without internet.')}</Text>
          <View style={{ gap: 12 }} accessibilityRole="radiogroup">
            <Choice icon="footsteps" on={mode === 'stage'} onPress={() => setMode('stage')} title={tr('Stage by stage')}
              text={tr('About {mb} MB per stage. The next stage is downloaded on its own before you reach it.', { mb: SIZE.stage })} />
            <Choice icon="cloud-download" on={mode === 'all'} onPress={() => setMode('all')} title={tr('Everything now')}
              text={tr('All {n} stages, about {mb} MB. Takes about {min} minutes while the app is open; you can learn in the meantime. Wi-Fi recommended.', { n: LEVELS.length, mb: SIZE.all, min: SIZE.allMin })} />
          </View>
          <Text style={s.small}>{tr('The recordings come from the server of the Quran Foundation, which sees your IP address when downloading. They stay only in this app. You can change the choice and delete the recordings in the settings.')}</Text>
          {bad ? <Text style={[s.text, { color: C.red, textAlign: 'center' }]}>{tr('Download failed. Check internet and storage space.')}</Text> : null}
          <Text style={[s.small, { fontStyle: 'italic' }]}>{QF_CREDIT}</Text>
        </View>
      </ScrollView>
      <View style={[s.inner, s.foot]}><Btn big icon="download" title={tr('Download')} disabled={busy} onPress={go} /></View>
    </SafeAreaView>
  );
}

/** Napredak prve dionice (vodič čeka na nju). */
export function useFirstSound() {
  const { nextLesson } = useProgress();
  const q = useQf();
  const locs = firstLocs(nextLesson);
  const left = QF_STORES && QF_ALLOWED ? qfMissing(locs, q.files) : 0;
  return { done: left === 0, part: locs.length ? 1 - left / locs.length : 1, failed: q.failed };
}

/** Postavke: šta je na telefonu, skini sve, etapa po etapa, obriši. */
export function SoundCard() {
  const q = useQf();
  const p = useProgress();
  const [sure, setSure] = useState(false);
  if (!QF_ALLOWED || !q.ready || !q.mode) return null;
  const level = levelOfItem(p.nextLesson ?? '') ?? LEVELS[LEVELS.length - 1];
  const all = q.mode === 'all';
  const locs = all ? null : stageLocs(level);
  const total = locs ? locs.length : ALL;
  const have = locs ? total - qfMissing(locs, q.files) : Math.min(q.files, total);
  const complete = q.files >= ALL;
  return (
    <Card style={{ gap: 10 }}>
      <Label>{tr('Sound')}</Label>
      {!QF_STORES ? <Text style={s.text}>{tr('In this preview the words play directly from the internet.')}</Text> : (
        <>
          <Text style={s.title}>{complete ? tr('All recordings are on the phone.')
            : all ? tr('All stages: {a} of {b} recordings', { a: fmtNum(have), b: fmtNum(total) })
              : tr('Stage {n}: {a} of {b} recordings', { n: level.n, a: fmtNum(have), b: fmtNum(total) })}</Text>
          {have < total ? <ProgressBar value={have / Math.max(1, total)} /> : null}
          {/* veličina se računa tek kad se ništa ne preuzima (prolazi kroz sve fajlove) */}
          {q.pending === 0 && q.files > 0 ? <Text style={s.text}>{tr('On the phone: {mb} MB', { mb: Math.round(qfBytes(q.files) / 1048576) })}</Text> : null}
          {q.pending > 0 && !q.failed ? <Text style={s.text}>{tr('Downloading while the app is open. It continues on its own next time.')}</Text> : null}
          {q.failed ? (
            <>
              <Text style={[s.text, { color: C.red }]}>{tr('Download failed. Check internet and storage space.')}</Text>
              <Btn kind="secondary" small icon="refresh" title={tr('Try again')} onPress={resume} />
            </>
          ) : null}
        </>
      )}
      {complete ? null : all
        ? <Btn kind="secondary" icon="footsteps" title={tr('Download stage by stage')} onPress={() => void setQfMode('stage')} />
        : <Btn icon="cloud-download" title={tr('Download everything now (about {mb} MB)', { mb: SIZE.all })} onPress={() => void setQfMode('all')} />}
      {sure ? (
        <>
          <Text style={s.text}>{tr('Delete all recordings from the phone? Then you choose again how to download the sound.')}</Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn small kind="secondary" title={tr('Cancel')} onPress={() => setSure(false)} style={{ flex: 1 }} />
            <Btn small kind="danger" title={tr('Delete')} onPress={() => void clearQf()} style={{ flex: 1 }} />
          </View>
        </>
      ) : <Btn kind="quiet" small icon="trash" title={tr('Delete recordings')} onPress={() => setSure(true)} />}
      {/* oznaka izvora koju traži dozvola */}
      <Text style={[s.small, { textAlign: 'left' }]}>{QF_CREDIT}</Text>
    </Card>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  scroll: { flexGrow: 1, justifyContent: 'center', paddingVertical: 14 },
  inner: { width: '100%', maxWidth: 560, alignSelf: 'center', paddingHorizontal: 20, gap: 13 },
  foot: { paddingTop: 8, paddingBottom: 12 },
  big: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.pri, alignItems: 'center', justifyContent: 'center', alignSelf: 'center' },
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink, textAlign: 'center' },
  title: { fontFamily: F.bold, fontSize: 16, color: C.ink, lineHeight: 22 },
  text: { fontFamily: F.text, fontSize: 15, color: C.inkSoft, lineHeight: 21 },
  small: { fontFamily: F.text, fontSize: 13, color: C.inkSoft, lineHeight: 18, textAlign: 'center' },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.card, borderRadius: 20, borderWidth: 2, borderColor: C.line, padding: 14 },
  choiceOn: { borderColor: C.pri, backgroundColor: C.priSoft },
  choiceIcon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center', backgroundColor: C.priSoft },
  choiceTitle: { fontFamily: F.bold, fontSize: 17, color: C.ink },
  notice: { position: 'absolute', left: 20, right: 20, bottom: 96, zIndex: 50, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#0D3A2B', borderRadius: 14, paddingVertical: 10, paddingHorizontal: 14 },
  noticeText: { fontFamily: F.medium, fontSize: 14, color: '#fff', flexShrink: 1 },
});
