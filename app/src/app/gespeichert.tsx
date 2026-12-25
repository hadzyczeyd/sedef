/**
 * 📌 Gespeicherte Verse: dijelovi ajeta koje je korisnik spremio u lekciji („📌 Speichern“),
 * za učenje napamet — arapski tekst, bosanski prijevod dijela i izvor (sura:ajet).
 * „Als PDF teilen“ napravi PDF na telefonu (bez interneta) i otvori dijeljenje,
 * pa ga korisnik može npr. poslati sebi na mail.
 */
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';
import { Alert, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { ArabicText } from '@/components/ArabicText';
import { targetSegments } from '@/components/Fragment';
import { APP_NAME } from '@/components/Logo';
import { Screen } from '@/components/Screen';
import { Body, Btn, Card } from '@/components/ui';
import { EXAMPLE_BY_ID, refLabel, type Example } from '@/content';
import { tr } from '@/lib/i18n';
import { go, goBack } from '@/lib/nav';
import { useProgress } from '@/lib/progress';
import { C, F, fmtDate, scaleOf } from '@/theme';

const ENT: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;' };
const esc = (t: string) => t.replace(/[&<>]/g, (c) => ENT[c] ?? c);
const arabicOf = (e: Example) => e.words.map((w) => w.ar).join(' ');

/** Rečenica primjera, značenje riječi podebljano. */
function Sentence({ e, size }: { e: Example; size: number }) {
  const ctx = e.ctx ?? '';
  const seg = targetSegments(ctx, e.target, e.occ);
  const st = [s.de, { fontSize: size, lineHeight: size * 1.3 }];
  if (!seg) return <Text style={st}>{ctx}</Text>;
  return <Text style={st}>{seg.map((x, i) => (x.on ? <Text key={i} style={s.deBold}>{x.t}</Text> : x.t))}</Text>;
}

function pdfHtml(items: Example[], title: string, source: string) {
  const rows = items.map((e) => {
    const ctx = e.ctx ?? '';
    const seg = targetSegments(ctx, e.target, e.occ);
    const de = seg ? seg.map((x) => (x.on ? `<b>${esc(x.t)}</b>` : esc(x.t))).join('') : esc(ctx);
    return `<div class="item"><div class="ref">${esc(refLabel(e))}</div><div class="ar" dir="rtl" lang="ar">${esc(arabicOf(e))}</div><div class="de">${de}</div></div>`;
  }).join('');
  return `<!doctype html><html lang="bs"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
    body { font-family: -apple-system, Roboto, 'Segoe UI', Arial, sans-serif; color: #12233A; margin: 28px; }
    h1 { color: #0F4A24; font-size: 22px; margin: 0 0 4px; } .sub { color: #5B6B7D; font-size: 12px; margin-bottom: 18px; }
    .item { border: 1px solid #DCE4EC; border-radius: 10px; padding: 12px 14px; margin-bottom: 12px; page-break-inside: avoid; }
    .ref { color: #5B6B7D; font-size: 12px; font-weight: 700; }
    .ar { font-family: 'Amiri Quran', 'Amiri', 'Noto Naskh Arabic', 'Scheherazade New', 'Traditional Arabic', serif; font-size: 26px; line-height: 1.9; text-align: right; margin: 6px 0; }
    .de { font-size: 15px; line-height: 1.35; } .de b { color: #0F4A24; } .foot { color: #8A97A6; font-size: 10px; margin-top: 18px; }
  </style></head><body><h1>${esc(title)}</h1><div class="sub">${APP_NAME} · ${fmtDate(new Date())}</div>${rows}<div class="foot">${esc(source)}</div></body></html>`;
}

export default function Saved() {
  const p = useProgress();
  const scale = scaleOf(p.settings.fontScale);
  const items = p.saved.map((id) => EXAMPLE_BY_ID.get(id)).filter((e): e is Example => !!e);
  const [busy, setBusy] = useState(false);

  const share = async () => {
    const html = pdfHtml(items, tr('Saved verses'), tr('Translation of the meanings: Rowwad Translation Center, QuranEnc.com'));
    setBusy(true);
    try {
      if (Platform.OS === 'web') {
        // web: lista u novom prozoru → „Drucken / Als PDF speichern“
        const w = window.open('', '_blank');
        if (w) { w.document.write(html); w.document.close(); w.focus(); w.print(); }
        return;
      }
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: tr('Share PDF') });
      } else {
        await Print.printAsync({ uri });
      }
    } catch {
      Alert.alert(tr('Saved verses'), tr('The PDF could not be created.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen footer={(
      <>
        {items.length > 0 && <Btn title={tr('Memorise verses')} icon="school" onPress={() => go('/auswendig')} />}
        {items.length > 0 && <Btn kind="secondary" title={busy ? tr('Creating PDF…') : tr('Share as PDF')} icon="document-text" disabled={busy} onPress={() => void share()} />}
        <Btn kind="secondary" title={tr('Back')} icon="arrow-back" onPress={goBack} />
      </>
    )}>
      <Text style={s.h1}>📌 {tr('Saved verses')}</Text>
      <Body style={{ color: C.inkSoft }}>
        {items.length
          ? tr('Learn these parts of verses by heart. As a PDF you can send them to yourself, e.g. by e-mail.')
          : tr('Nothing saved yet. In a lesson, tap “📌 Save” under a verse.')}
      </Body>
      {items.map((e) => (
        <Card key={e.id} style={{ gap: 6 }}>
          <View style={s.head}>
            <Text style={s.ref}>
              {refLabel(e)}
              {p.memo[e.id] === 'ok' ? <Text style={s.known}>  ✓ {tr('known by heart')}</Text> : null}
            </Text>
            <Pressable onPress={() => p.toggleSaved(e.id)} hitSlop={8} accessibilityRole="button" accessibilityLabel={tr('Remove')}>
              <Text style={s.remove}>{tr('Remove')}</Text>
            </Pressable>
          </View>
          <ArabicText size={24 * scale} tight>{arabicOf(e)}</ArabicText>
          <Sentence e={e} size={16 * scale} />
        </Card>
      ))}
    </Screen>
  );
}

const s = StyleSheet.create({
  h1: { fontFamily: F.bold, fontSize: 26, color: C.ink },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ref: { fontFamily: F.bold, fontSize: 13, color: C.inkSoft },
  known: { fontFamily: F.bold, fontSize: 13, color: C.ok },
  remove: { fontFamily: F.bold, fontSize: 13, color: C.red },
  de: { fontFamily: F.text, color: C.ink, textAlign: 'center' },
  deBold: { fontFamily: F.bold, color: C.pri },
});
