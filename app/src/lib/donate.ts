import Constants from 'expo-constants';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

/**
 * Freiwillige Projektunterstützung über Google Play Billing (expo-iap). Keine Paywall: es schaltet nichts frei.
 * Iznosi su potrošni proizvodi („Verbrauchbar“) koje autorica kreira u Play Console s tačno ovim ID-jevima;
 * svaki se može kupiti više puta (finishTransaction s isConsumable).
 *
 * expo-iap je nativni modul: nema ga na webu ni u Expo Go, pa se učitava tek ovdje i samo na Androidu —
 * bez njega ekran pokaže napomenu umjesto da se aplikacija sruši.
 * Aplikacija i dalje nema dozvolu INTERNET: plaćanje obavlja aplikacija Google Play (dozvola com.android.vending.BILLING).
 */
/**
 * Projektunterstützung (odluka autorice 30.11.2026): 1, 10, 25 € + „Anderer Betrag“ (50, 100 €), svaki s veselim opisom.
 * Google Play ne dozvoljava slobodan unos iznosa — svaki iznos je poseban proizvod u Play Console.
 */
export const DONATION_SKUS = ['trinkgeld_1', 'trinkgeld_10', 'trinkgeld_25'] as const;
export const DONATION_MORE_SKUS = ['trinkgeld_50', 'trinkgeld_100'] as const;
export const ALL_DONATION_SKUS = [...DONATION_SKUS, ...DONATION_MORE_SKUS];
/** etape na čijem kraju se pokaže podsjetnik na donaciju (odluka autorice: 4 puta kroz cijeli put) */
export const REMINDER_STAGES = new Set([3, 7, 14, 21]); // 21 = zadnja etapa (vrh, od 27.11.2026)
/** prikaz dok se cijene iz Google Play ne učitaju (Play pokaže pravu cijenu u lokalnoj valuti) */
export const DONATION_LABELS: Record<string, string> = {
  trinkgeld_1: '1 €', trinkgeld_10: '10 €', trinkgeld_25: '25 €', trinkgeld_50: '50 €', trinkgeld_100: '100 €',
};
/** veseli opis uz svaki iznos (ključ za tr; tekstovi autorice) */
export const DONATION_CAPTIONS: Record<string, string> = {
  trinkgeld_1: 'tip_1', trinkgeld_10: 'tip_10', trinkgeld_25: 'tip_25', trinkgeld_50: 'tip_50', trinkgeld_100: 'tip_100',
};

type Iap = typeof import('expo-iap');
let cached: Iap | null | undefined;

export function iapModule(): Iap | null {
  if (cached !== undefined) return cached;
  if (Platform.OS !== 'android' || Constants.executionEnvironment === 'storeClient') return (cached = null);
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    cached = require('expo-iap') as Iap;
  } catch {
    cached = null;
  }
  return cached;
}

export type DonateState = 'loading' | 'ready' | 'unavailable' | 'busy' | 'thanks' | 'error';

/**
 * Veza s Google Play dok je ekran otvoren: cijene, kupovina i završetak kupovine (potrošni proizvod).
 * `give(sku)` pokrene plaćanje; odustajanje vraća stanje na 'ready' bez poruke o grešci.
 */
export function useDonate(skus: readonly string[]) {
  const [state, setState] = useState<DonateState>(() => (iapModule() ? 'loading' : 'unavailable'));
  const [prices, setPrices] = useState<Record<string, string>>({});
  const alive = useRef(true);
  const key = skus.join(',');

  useEffect(() => {
    alive.current = true;
    const iap = iapModule();
    if (!iap) return;
    const subs: { remove: () => void }[] = [];
    (async () => {
      try {
        await iap.initConnection();
        subs.push(iap.purchaseUpdatedListener(async (purchase) => {
          try {
            await iap.finishTransaction({ purchase, isConsumable: true });
            if (alive.current) setState('thanks');
          } catch {
            if (alive.current) setState('error');
          }
        }));
        subs.push(iap.purchaseErrorListener((e) => {
          if (alive.current) setState(e.code === iap.ErrorCode.UserCancelled ? 'ready' : 'error');
        }));
        const products = (await iap.fetchProducts({ skus: key.split(','), type: 'in-app' })) ?? [];
        const map: Record<string, string> = {};
        for (const pr of products as { id: string; displayPrice?: string }[]) if (pr?.id && pr.displayPrice) map[pr.id] = pr.displayPrice;
        if (!alive.current) return;
        setPrices(map);
        setState(Object.keys(map).length ? 'ready' : 'unavailable');
      } catch {
        if (alive.current) setState('unavailable');
      }
    })();
    return () => {
      alive.current = false;
      subs.forEach((x) => x.remove());
      void iap.endConnection().catch(() => {});
    };
  }, [key]);

  const canGive = (sku: string) => !!prices[sku] && (state === 'ready' || state === 'thanks' || state === 'error');
  const give = (sku: string) => {
    const iap = iapModule();
    if (!iap || !canGive(sku)) return;
    setState('busy');
    iap.requestPurchase({ request: { google: { skus: [sku] } }, type: 'in-app' }).catch(() => {
      if (alive.current) setState('error');
    });
  };
  return { state, prices, canGive, give };
}
