import Constants from 'expo-constants';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/**
 * Dobrovoljna podrška projektu preko Google Play Billinga (expo-iap). Ništa se time ne otključava.
 * Iznosi su potrošni proizvodi (consumable) koje autorica kreira u Play Console s tačno ovim ID-jevima;
 * svaki se može kupiti više puta (finishTransaction s isConsumable).
 *
 * expo-iap je nativni modul: nema ga na webu ni u Expo Go, pa se učitava tek ovdje i samo na Androidu —
 * bez njega ekran pokaže napomenu umjesto da se aplikacija sruši.
 * Plaćanje obavlja aplikacija Google Play (dozvola com.android.vending.BILLING).
 */
/**
 * Iznosi (odluka autorice 30.11.2026): 1, 10, 25 € + „Drugi iznos“ (50, 100 €), svaki s veselim opisom.
 * Google Play ne dozvoljava slobodan unos iznosa — svaki iznos je poseban proizvod u Play Console.
 */
export const DONATION_SKUS = ['napojnica_1', 'napojnica_10', 'napojnica_25'] as const;
export const DONATION_MORE_SKUS = ['napojnica_50', 'napojnica_100'] as const;
export const ALL_DONATION_SKUS = [...DONATION_SKUS, ...DONATION_MORE_SKUS];
/** etape na čijem kraju se pokaže podsjetnik na donaciju (odluka autorice: 4 puta kroz cijeli put) */
export const REMINDER_STAGES = new Set([3, 7, 14, 21]); // 21 = zadnja etapa (Baščaršija)
/** prikaz dok se cijene iz Google Play ne učitaju (Play pokaže pravu cijenu u lokalnoj valuti) */
export const DONATION_LABELS: Record<string, string> = {
  napojnica_1: '1 €', napojnica_10: '10 €', napojnica_25: '25 €', napojnica_50: '50 €', napojnica_100: '100 €',
};
/** veseli opis uz svaki iznos (ključ za tr; tekstovi autorice) */
export const DONATION_CAPTIONS: Record<string, string> = {
  napojnica_1: 'tip_1', napojnica_10: 'tip_10', napojnica_25: 'tip_25', napojnica_50: 'tip_50', napojnica_100: 'tip_100',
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

export type DonateState = 'loading' | 'ready' | 'unavailable' | 'no-products' | 'busy' | 'pending' | 'thanks' | 'error';

interface Offer { price: string; /** samo kad proizvod nema „stari“ način kupovine (Play Billing 8: više opcija kupovine) */ token?: string }
interface PlayProduct { id: string; displayPrice?: string; discountOffers?: { displayPrice?: string; offerTokenAndroid?: string | null }[] | null }

/** Cijena i ponuda proizvoda. Kad opcija kupovine nije označena kao „kompatibilna unazad“, cijena je samo u `discountOffers`. */
export function offerOf(pr: PlayProduct): Offer | null {
  if (pr.displayPrice) return { price: pr.displayPrice };
  const o = pr.discountOffers?.find((x) => x.displayPrice && x.offerTokenAndroid);
  return o ? { price: o.displayPrice!, token: o.offerTokenAndroid! } : null;
}

/**
 * Veza s Google Play dok je ekran otvoren: cijene, kupovina i završetak kupovine (potrošni proizvod).
 * `give(sku)` pokrene plaćanje; odustajanje vraća stanje na 'ready' bez poruke o grešci.
 * 'unavailable' = nema veze s Google Play; 'no-products' = veza radi, ali u Play Consoleu nema aktivnih proizvoda
 * s ovim ID-jevima (provjeri: Monetarisieren → Einmalprodukte → svaki mora biti „Aktiv“). `retry` pokuša ponovo.
 */
export function useDonate(skus: readonly string[]) {
  const [state, setState] = useState<DonateState>(() => (iapModule() ? 'loading' : 'unavailable'));
  const [offers, setOffers] = useState<Record<string, Offer>>({});
  const [attempt, setAttempt] = useState(0);
  const key = skus.join(',');

  useEffect(() => {
    const iap = iapModule();
    if (!iap) return;
    let alive = true;
    const ids = key.split(',');
    const subs: { remove: () => void }[] = [];
    (async () => {
      try {
        // slušaoci prije veze: Play može javiti kupovinu čim se veza uspostavi
        subs.push(iap.purchaseUpdatedListener(async (purchase) => {
          // plaćanje koje se tek obrađuje (npr. gotovinom) ne smije se završiti dok ga Google ne potvrdi
          if (purchase.purchaseState === 'pending') { if (alive) setState('pending'); return; }
          try {
            await iap.finishTransaction({ purchase, isConsumable: true });
            if (alive) setState('thanks');
          } catch {
            // uplata je prošla; završi se pri sljedećem otvaranju ekrana (vidi dolje)
            if (alive) setState('pending');
          }
        }));
        subs.push(iap.purchaseErrorListener((e) => {
          if (alive) setState(e.code === iap.ErrorCode.UserCancelled ? 'ready' : 'error');
        }));
        await iap.initConnection();
        if (!alive) return;
        // kupovine koje nisu završene (aplikacija zatvorena usred plaćanja): bez ovoga isti iznos više ne bi mogao da se izabere
        try {
          for (const old of (await iap.getAvailablePurchases()) ?? []) {
            if (ids.includes(old.productId) && old.purchaseState === 'purchased') await iap.finishTransaction({ purchase: old, isConsumable: true });
          }
        } catch { /* pokušava se opet sljedeći put */ }
        const products = ((await iap.fetchProducts({ skus: ids, type: 'in-app' })) ?? []) as PlayProduct[];
        if (!alive) return;
        const map: Record<string, Offer> = {};
        for (const pr of products) { const o = pr?.id ? offerOf(pr) : null; if (o) map[pr.id] = o; }
        setOffers(map);
        setState((now) => (now === 'loading' ? (Object.keys(map).length ? 'ready' : 'no-products') : now));
      } catch {
        if (alive) setState('unavailable');
      }
    })();
    return () => {
      alive = false;
      subs.forEach((x) => x.remove());
      void iap.endConnection().catch(() => {});
    };
  }, [key, attempt]);

  const prices: Record<string, string> = Object.fromEntries(Object.entries(offers).map(([id, o]) => [id, o.price]));
  const canGive = (sku: string) => !!offers[sku] && state !== 'loading' && state !== 'busy';
  const give = (sku: string) => {
    const iap = iapModule();
    if (!iap || !canGive(sku)) return;
    setState('busy');
    const { token } = offers[sku];
    iap.requestPurchase({ request: { google: { skus: [sku], ...(token ? { offerToken: token } : {}) } }, type: 'in-app' }).catch((e: { code?: string }) => {
      setState(e?.code === iap.ErrorCode.UserCancelled ? 'ready' : 'error');
    });
  };
  const retry = () => { if (iapModule()) { setState('loading'); setAttempt((n) => n + 1); } };
  return { state, prices, canGive, give, retry };
}
