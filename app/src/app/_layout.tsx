import { AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { Montserrat_400Regular, Montserrat_600SemiBold, Montserrat_700Bold, useFonts } from '@expo-google-fonts/montserrat';
import { getLoadedFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { Loading } from '@/components/Loading';
import { SoundNotice, SoundSetup, SoundSync } from '@/components/Sound';
import { Tutorial } from '@/components/Tutorial';
import { warmUpSound } from '@/components/usePlayer';
import { Welcome } from '@/components/Welcome';
import { ProgressProvider, useProgress } from '@/lib/progress';
import { initQf, useQf } from '@/lib/qfAudio';
import { QF_ALLOWED } from '@/lib/qfAudio.shared';
import { loadItem, saveItem } from '@/lib/storage';
import { C } from '@/theme';

SplashScreen.preventAutoHideAsync();

// logo se kratko vidi (skraćeno sa 6 na 2 s, želja korisnika 25.12.2026)
const MIN_LOADING_MS = 2000;
// Android APK ima fontove ugrađene pri buildu (expo-font plugin u app.json) — ne učitavaju se ponovo pri pokretanju.
// Expo Go, web i iOS ih učitavaju ovdje.
const FONTS = { AmiriQuran_400Regular, Montserrat_400Regular, Montserrat_600SemiBold, Montserrat_700Bold };
const embedded = (() => { try { return getLoadedFonts().includes('AmiriQuran_400Regular'); } catch { return false; } })();

/** vodič je pogledan (jednom po telefonu, ne po profilu) */
const GUIDE_KEY = 'hd/vodic';

function Root() {
  const { ready, profile } = useProgress();
  const [fontsLoaded, fontError] = useFonts(embedded ? {} : FONTS);
  const qf = useQf();
  const [guide, setGuide] = useState<'?' | 'show' | 'done'>('?');
  useEffect(() => {
    void initQf();
    loadItem(GUIDE_KEY).then((x) => setGuide(x ? 'done' : 'show'), () => setGuide('show'));
  }, []);
  const loaded = ready && qf.ready && guide !== '?' && (fontsLoaded || !!fontError);
  const [loading, setLoading] = useState<'show' | 'hide' | 'gone'>('show');
  useEffect(() => {
    if (!loaded) return;
    void SplashScreen.hideAsync();
    warmUpSound(); // jedan plejer za cijelu aplikaciju, napravljen dok traje ekran za učitavanje
    const t = setTimeout(() => setLoading('hide'), MIN_LOADING_MS);
    return () => clearTimeout(t);
  }, [loaded]);
  if (!loaded) return null;
  return (
    <>
      <StatusBar style="dark" />
      {/* ispod ekrana za učitavanje ništa se ne prikazuje (na Androidu se logo s Welcome ekrana vidio iznad njega — dva logoa);
          sadržaj se pojavi tek kad ekran za učitavanje počne nestajati */}
      {/* prvo pokretanje: dobrodošlica i profil → izbor kako skinuti zvuk (obavezno) → vodič → put */}
      {loading === 'show' ? null : !profile ? <Welcome />
        : QF_ALLOWED && !qf.mode ? <SoundSetup />
          : guide === 'show' ? <Tutorial first onDone={() => { setGuide('done'); void saveItem(GUIDE_KEY, '1'); }} />
            : <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'fade', animationDuration: 180 }} />}
      {profile ? <><SoundSync /><SoundNotice /></> : null}
      {loading !== 'gone' && <Loading hide={loading === 'hide'} onDone={() => setLoading('gone')} />}
    </>
  );
}

export default function Layout() {
  return (
    <ProgressProvider>
      <Root />
    </ProgressProvider>
  );
}
