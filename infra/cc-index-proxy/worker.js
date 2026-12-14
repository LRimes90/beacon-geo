// Proxy di sola lettura verso l'indice di Common Crawl, usato da audit.js quando
// index.commoncrawl.org rifiuta la connessione dal server di produzione (dic. 2026).
// Non è un proxy aperto: solo GET, solo i path dell'indice, solo gli IP elencati nel
// secret ALLOW_IPS (separati da virgola, impostato con `wrangler secret put ALLOW_IPS`).
const PATH_OK = /^\/(collinfo\.json|CC-MAIN-\d{4}-\d{2}-index)$/;

export default {
  async fetch(req, env) {
    const { pathname, search } = new URL(req.url);
    const ip = req.headers.get('CF-Connecting-IP') || '';
    const allow = (env.ALLOW_IPS || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (req.method !== 'GET' || !allow.includes(ip) || !PATH_OK.test(pathname)) {
      return new Response('forbidden', { status: 403 });
    }
    const res = await fetch('https://index.commoncrawl.org' + pathname + search, {
      headers: { 'User-Agent': 'beacon-geo cc-index-proxy (+https://beacon.lucarimediotti.com/)' },
    });
    return new Response(res.body, {
      status: res.status,
      headers: { 'Content-Type': res.headers.get('Content-Type') || 'text/plain; charset=utf-8' },
    });
  },
};
