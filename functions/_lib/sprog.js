// Sitets sprog (W24Labs Free Site Kit). Sættes af build/opsaet.py --sprog:
//   begge → dansk i roden og engelsk under /en/ · da → kun dansk · en → kun engelsk, i roden.
// Bruges af side-middlewaren (partials, brødkrummer, optælling), fejlsvarene og build/preview.py.
export const ROD_SPROG = 'da';
export const SPROG = ['da', 'en'];

/** Sproget for en sti: /en/… er engelsk, når sitet har begge sprog; alt andet er rodsproget. */
export const sprogAf = sti => (SPROG.length > 1 && (sti === '/en' || sti.startsWith('/en/')) ? 'en' : ROD_SPROG);

/** Sti i et givet sprog: '/services/' på engelsk bliver '/en/services/', når engelsk ikke er rodsproget. */
export const stiPaa = (lang, sti) => (lang === ROD_SPROG ? sti : '/' + lang + sti);
