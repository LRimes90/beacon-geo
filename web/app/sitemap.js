// app/sitemap.js — Next 14 serve questo su /sitemap.xml.
// Le rotte sono le stesse di nav.jsx (TOOLS): aggiungere un tool = una riga in ROUTES.
// Da quando middleware.js dà un URL a ogni lingua, ogni rotta esiste in 6 varianti.
// In sitemap però vanno solo italiano e inglese: 5 × 2 = 10 URL. Con 30 URL Google
// ne teneva fuori 27 («Rilevata, ma attualmente non indicizzata», GSC 02.12.2026):
// meglio concentrare la scansione sulle due lingue col pubblico reale. Le altre 4
// restano raggiungibili dall'hreflang completo nell'<head> di ogni pagina (layout.jsx).
import { langPath } from './locales';

const SITEMAP_LOCALES = ['it', 'en'];

const BASE = 'https://beacon.lucarimediotti.com';

const ROUTES = [
  { path: '/', priority: 1 },
  { path: '/report', priority: 0.9 },
  { path: '/a11y', priority: 0.8 },
  { path: '/perf', priority: 0.8 },
  { path: '/aiact', priority: 0.8 },
];

export default function sitemap() {
  const now = new Date();
  return ROUTES.flatMap(({ path, priority }) => {
    // Stesso set di alternate per tutte le varianti della rotta: è la reciprocità
    // che Google richiede (ogni variante deve elencare anche sé stessa).
    const languages = Object.fromEntries(SITEMAP_LOCALES.map((l) => [l, BASE + langPath(l, path)]));
    languages['x-default'] = BASE + langPath('it', path);

    return SITEMAP_LOCALES.map((lang) => ({
      url: BASE + langPath(lang, path),
      lastModified: now,
      changeFrequency: 'monthly',
      // Le traduzioni valgono meno dell'originale italiano: -0.1, mai sotto 0.1.
      priority: lang === 'it' ? priority : Math.round((priority - 0.1) * 10) / 10,
      alternates: { languages },
    }));
  });
}
