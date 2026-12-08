import { router, type Href } from 'expo-router';

/**
 * Navigacija s zaštitom od duplog dodira: ako je prvi dodir „spor“, drugi ne smije otvoriti isti ekran dvaput.
 * Prelaz kreće u sljedećem frejmu, pa se dugme prvo vizuelno digne (odmah se vidi da je dodir primljen).
 */
let lock = 0;
const guarded = (fn: () => void) => {
  const now = Date.now();
  if (now - lock < 700) return;
  lock = now;
  requestAnimationFrame(fn);
};

export const go = (href: Href) => guarded(() => router.push(href));
export const goReplace = (href: Href) => guarded(() => router.replace(href));
export const goBack = () => guarded(() => { if (router.canGoBack()) router.back(); else router.replace('/'); });
