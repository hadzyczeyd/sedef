/** Pohvala na arapskom (odluka autorice), redom jedan za drugim — u vježbama i na kraju lekcije. */
export const PRAISE_AR = ['ٱلْحَمْدُ لِلَّهِ', 'مَا شَآءَ ٱللَّهُ', 'تَبَارَكَ ٱللَّهُ', 'ٱللَّهُمَّ بَارِكْ'];
let next = 0;
export const nextPraise = () => PRAISE_AR[next++ % PRAISE_AR.length];
